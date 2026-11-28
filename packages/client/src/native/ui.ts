import type {
	NativeBridgeCapability,
	NativeBridgeMethod,
	NativeBridgePlatform,
	NativeUIArgument,
	NativeUIBridge,
	NativeUIScope,
	NativeSerializable,
} from '@unbound-app/types';
import { NATIVE_BRIDGE_METHOD_CAPABILITIES } from '@unbound-app/types/native';
import { createLogger } from '@unbound-app/logger';

import { NativeBridgeDisposedError, NativeBridgeUnavailableError } from '~/native/errors';
import type { AddonAttribution } from '~/addons/crash-guard';
import { markUIScope } from '~/native/capability-use';
import { getNativeBridge } from '~/native/bridge';
import { findByProps } from '~/metro/lookups';

type UIWorklet<A extends NativeUIArgument[], R> = (...args: A) => R;

type Settle = (result: GuardedResult) => void;

type UIRuntime = {
	runOnJS?: (callback: Settle) => Settle;
	runOnUI?: <A extends NativeUIArgument[]>(worklet: UIWorklet<A, void>) => (...args: A) => void;
};

type ResolvedUIRuntime = Required<UIRuntime> & { version: string };

type GuardedResult = { ok: true; value: unknown } | { ok: false; error: string };

// UNKNOWN: a plugin worklet may return any value the UI runtime can share back.
type PluginWorklet = (...args: never[]) => unknown;

type WorkletClosure = {
	worklet?: PluginWorklet;
	runOnJS?: (callback: Settle) => Settle;
	settle?: Settle;
	listener?: (...args: NativeSerializable[]) => void;
	done?: () => void;
};

type WorkletGuard = {
	hash: number;
	code: string;
};

type ScopedUIBridge = {
	bridge: NativeUIBridge;
	dispose: () => void;
};

const logger = createLogger('Native', 'UI');

const Reanimated = findByProps('runOnJS', 'runOnUI');
const LazyReanimatedModule = findByProps('ReanimatedModule');

// Reanimated version -> the react-native-worklets version it must run on, or undefined when Reanimated carries its own worklets (3.x).
const SUPPORTED_WORKLET_RUNTIMES = new Map<string, string | undefined>([
	['3.19.4', undefined],
	['4.8.0-main', '0.14.0-main'],
]);

// Each `code` is a parenthesized expression: react-native-worklets evals it as is, and Reanimated 3 wraps it again harmlessly.
const GUARDED_RUN = {
	hash: 0x75_6e_62_01,
	code: "(function unboundGuardedRun(){const{worklet}=this.__closure;try{worklet.apply(undefined,arguments);}catch(error){if(Object(error).code!=='NATIVE_PLUGIN_SCOPE_DISPOSED'){console.error('[Unbound] A UI worklet failed: '+String(error));}}})",
};

const GUARDED_CALL = {
	hash: 0x75_6e_62_03,
	code: '(function unboundGuardedCall(){const{worklet,runOnJS,settle}=this.__closure;let result;try{result={ok:true,value:worklet.apply(undefined,arguments)};}catch(error){result={ok:false,error:String(error)};}runOnJS(settle)(result);})',
};

const JS_CALLBACK = {
	hash: 0x75_6e_62_05,
	code: '(function unboundJSCallback(){const{runOnJS,listener}=this.__closure;runOnJS(listener).apply(undefined,arguments);})',
};

const DISPOSE_SCOPES = {
	hash: 0x75_6e_62_09,
	code: "(function unboundDisposeScopes(){const{runOnJS,done}=this.__closure;for(let index=0;index<arguments.length;index++){try{arguments[index].dispose();}catch(error){console.error('[Unbound] Failed to dispose a UI scope: '+String(error));}}runOnJS(done)();})",
};

const PREPARED_CALL_METHODS: ReadonlySet<NativeBridgeMethod> = new Set([
	'objc.prepare',
	'objc.invokePrepared',
	'objc.disposePlan',
	'java.prepare',
	'java.invokePrepared',
	'java.disposePlan',
]);

const PROMISE_METHODS: ReadonlySet<NativeBridgeMethod> = new Set([
	'objc.batch',
	'objc.snapshot',
	'objc.findViews',
	'java.findViews',
]);

/**
 * @description Lists the method paths a UI scope may use: every synchronous method whose capability the plugin declares.
 * @param capabilities The capabilities the plugin declares.
 * @returns The method paths.
 */
export function uiScopePaths(
	capabilities: readonly NativeBridgeCapability[],
): NativeBridgeMethod[] {
	return (Object.keys(NATIVE_BRIDGE_METHOD_CAPABILITIES) as NativeBridgeMethod[]).filter(
		(path) =>
			capabilities.includes(NATIVE_BRIDGE_METHOD_CAPABILITIES[path]) &&
			!path.endsWith('Async') &&
			!PROMISE_METHODS.has(path) &&
			!PREPARED_CALL_METHODS.has(path),
	);
}

function createUIScope(
	platform: NativeBridgePlatform | undefined,
	paths: readonly string[],
): NativeUIScope {
	const bridge = getNativeBridge();
	const factory = platform === 'android' ? bridge?.java : bridge?.objc;

	if (!factory) {
		throw new NativeBridgeUnavailableError('UI-runtime native scopes are unavailable.');
	}

	return factory.createUIScope(paths);
}

function readReanimatedVersions(): [unknown, unknown] {
	return [
		Reflect.get(globalThis, '_REANIMATED_VERSION_JS'),
		Reflect.get(globalThis, '_REANIMATED_VERSION_CPP'),
	];
}

function reanimatedVersionsBuildingItsModule(): [unknown, unknown] {
	const versions = readReanimatedVersions();

	if (versions[0] !== undefined) {
		return versions;
	}

	void LazyReanimatedModule?.ReanimatedModule;

	return readReanimatedVersions();
}

function hasUIRuntimeHolder(): boolean {
	const runtimeHolder = Reflect.get(globalThis, '__UI_WORKLET_RUNTIME_HOLDER');

	return runtimeHolder !== null && runtimeHolder !== undefined;
}

function uiRuntime(): ResolvedUIRuntime {
	const runtime = Reanimated as UIRuntime | undefined;

	if (!runtime?.runOnJS || !runtime.runOnUI) {
		throw new NativeBridgeUnavailableError('The UI runtime is unavailable.');
	}

	const [version, nativeVersion] = reanimatedVersionsBuildingItsModule();
	const unversionedNative = nativeVersion === undefined && hasUIRuntimeHolder();

	if (
		typeof version !== 'string' ||
		(version !== nativeVersion && !unversionedNative) ||
		!SUPPORTED_WORKLET_RUNTIMES.has(version)
	) {
		throw new NativeBridgeUnavailableError(
			`The UI runtime version is unsupported (JS ${String(version)}, native ${String(nativeVersion)}).`,
		);
	}

	const workletsVersion = SUPPORTED_WORKLET_RUNTIMES.get(version);
	const workletsJS = Reflect.get(globalThis, '_WORKLETS_VERSION_JS');
	const workletsNative = Reflect.get(globalThis, '_WORKLETS_VERSION_CPP');

	const workletsNativeMatches =
		workletsNative === workletsVersion || (unversionedNative && workletsNative === undefined);

	if (
		workletsVersion !== undefined &&
		(workletsJS !== workletsVersion || !workletsNativeMatches)
	) {
		throw new NativeBridgeUnavailableError(
			`The worklets runtime version is unsupported (Reanimated ${version}, JS ${String(workletsJS)}, native ${String(workletsNative)}).`,
		);
	}

	return { runOnJS: runtime.runOnJS, runOnUI: runtime.runOnUI, version };
}

function guardWorklet<A extends NativeUIArgument[]>(
	guard: WorkletGuard,
	closure: WorkletClosure,
	version: string,
): UIWorklet<A, void> {
	return Object.assign(() => undefined, {
		__closure: closure,
		__workletHash: guard.hash,
		__initData: {
			code: guard.code,
			location: 'unbound/native/ui',
			version,
		},
	});
}

function disposeNow(scopes: readonly NativeUIScope[]) {
	for (const scope of scopes) {
		try {
			scope.dispose();
		} catch (error) {
			logger.error('Failed to dispose a UI scope:', error);
		}
	}
}

const DISPOSE_TIMEOUT_MS = 2000;

function disposeAfterQueuedWork(scopes: readonly NativeUIScope[], owner: string) {
	if (!scopes.length) return;

	let finished = false;
	const timeout = setTimeout(() => {
		if (finished) return;

		logger.error(
			`Failed to dispose the UI scopes of ${owner}: the UI thread did not reach them within ${DISPOSE_TIMEOUT_MS} ms, so they are disposed here.`,
		);
		disposeNow(scopes);
	}, DISPOSE_TIMEOUT_MS);

	function done() {
		finished = true;
		clearTimeout(timeout);
	}

	try {
		const runtime = uiRuntime();

		runtime.runOnUI(
			guardWorklet<NativeUIScope[]>(
				DISPOSE_SCOPES,
				{ runOnJS: runtime.runOnJS, done },
				runtime.version,
			),
		)(...scopes);
	} catch (error) {
		done();
		logger.error(`Failed to queue UI scope disposal for ${owner}:`, error);
		disposeNow(scopes);
	}
}

/**
 * @description Builds a plugin's UI-runtime bridge, which opens native scopes limited to its capabilities and removes their hooks when disposed.
 * @param capabilities The capabilities the plugin declares for this platform.
 * @param platform The host platform.
 * @param owner The plugin's id, named when its scopes are slow to dispose.
 * @param attribute Marks the plugin active while a scope opens, so the loader blames its hooks for main-thread stalls.
 * @returns The bridge and its `dispose`.
 */
export function createScopedUIBridge(
	capabilities: readonly NativeBridgeCapability[],
	platform?: NativeBridgePlatform,
	owner = 'a plugin',
	attribute?: AddonAttribution,
): ScopedUIBridge {
	const scopes = new Set<NativeUIScope>();
	const reportedFailures = new Set<string>();
	let disposed = false;

	function reportFailure(worklet: CallableFunction, message: string) {
		const name = worklet.name || 'an anonymous worklet';

		if (reportedFailures.has(name)) return;

		reportedFailures.add(name);
		logger.warn(`Failed to run UI worklet ${name} for ${owner}:`, new Error(message));
	}

	function requireActive() {
		if (disposed) {
			throw new NativeBridgeDisposedError();
		}
	}

	return {
		bridge: {
			createScope() {
				requireActive();
				const open = () => createUIScope(platform, uiScopePaths(capabilities));
				const scope = attribute ? attribute(open)() : open();

				scopes.add(scope);
				markUIScope(owner);

				return scope;
			},
			call(worklet, ...args) {
				requireActive();
				const runtime = uiRuntime();

				let cancel = () => {};
				const pending = new Promise<ReturnType<typeof worklet>>((resolve, reject) => {
					let settled = false;

					function complete(action: () => void) {
						if (settled) return;

						settled = true;
						clearTimeout(timeout);
						action();
					}
					function rejectCall(error: Error) {
						complete(() => reject(error));
					}
					cancel = () =>
						rejectCall(
							Object.assign(new Error('The UI call was cancelled.'), {
								code: 'NATIVE_PLUGIN_CALL_CANCELLED',
							}),
						);
					const timeout = setTimeout(
						() =>
							rejectCall(
								Object.assign(new Error('The UI call timed out.'), {
									code: 'NATIVE_PLUGIN_CALL_TIMEOUT',
								}),
							),
						5000,
					);
					const settle: Settle = (result) => {
						if (result.ok) {
							complete(() => resolve(result.value as ReturnType<typeof worklet>));
						} else {
							reportFailure(worklet, result.error);
							rejectCall(new Error(result.error));
						}
					};
					const guarded = guardWorklet<typeof args>(
						GUARDED_CALL,
						{
							worklet,
							runOnJS: runtime.runOnJS,
							settle,
						},
						runtime.version,
					);

					try {
						runtime.runOnUI(guarded)(...args);
					} catch (error) {
						rejectCall(error instanceof Error ? error : new Error(String(error)));
					}
				});

				return Object.assign(pending, { cancel: () => cancel() });
			},
			run(worklet, ...args) {
				requireActive();
				const runtime = uiRuntime();
				const guarded = guardWorklet<typeof args>(
					GUARDED_RUN,
					{ worklet },
					runtime.version,
				);

				runtime.runOnUI(guarded)(...args);
			},
			callback(listener) {
				requireActive();
				const runtime = uiRuntime();

				function forward(...args: NativeSerializable[]) {
					if (!disposed) {
						Reflect.apply(listener, undefined, args);
					}
				}

				return guardWorklet(
					JS_CALLBACK,
					{
						runOnJS: runtime.runOnJS,
						listener: forward,
					},
					runtime.version,
				);
			},
		},
		dispose() {
			if (disposed) return;

			disposed = true;
			disposeAfterQueuedWork([...scopes], owner);
			scopes.clear();
		},
	};
}
