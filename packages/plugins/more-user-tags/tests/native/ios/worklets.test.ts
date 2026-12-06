import { afterEach, beforeEach, expect, test } from 'bun:test';
import { native } from '@unbound-app/api/testing';
import type { NativeObjectHandle } from '@unbound-app/api/native';

import {
	inspectTagGradients,
	installTagGradients,
	removeTagGradients,
	setTagSettings,
	type TagSettings,
} from '~/native/ios/worklets';

const { bridge: objc, create, registerClass } = native.objc;
const tagClass = 'DiscordChat.MessageTagView';
const settings: TagSettings = {
	appearances: { 'admin:#ff0000': { colors: ['#ff0000', '#0000ff'], style: 'gradient' } },
	reduceMotion: true,
};

beforeEach(() => {
	registerClass('UIColor', {
		classMethods: {
			clearColor: () => create('UIColor'),
			'colorWithRed:green:blue:alpha:': () => create('UIColor'),
		},
		methods: {
			description: () => 'UIExtendedSRGBColorSpace 1 0 0 1',
			CGColor: (self) => self,
			'isEqual:': (self, other) => self === other,
		},
	});
	registerClass('NSArray', {
		classMethods: { 'arrayWithObject:': (_, color) => [color as NativeObjectHandle] },
	});
	registerClass('CAGradientLayer', {
		classMethods: { layer: () => create('CAGradientLayer') },
		methods: {
			'insertSublayer:below:': (self, layer) => {
				objc.setIvar(layer as NativeObjectHandle, 'parent', self);
			},
			removeFromSuperlayer: (self) => {
				objc.setIvar(self, 'parent', null);
			},
			superlayer: (self) => objc.getIvar(self, 'parent'),
			sublayers: () => [],
			hash: () => 2,
			cornerRadius: () => 2,
			'setName:': () => {},
			'setFrame:': () => {},
			'setCornerRadius:': () => {},
			'setHidden:': () => {},
			'setColors:': () => {},
			'setLocations:': () => {},
			'setStartPoint:': () => {},
			'setEndPoint:': () => {},
			'setMasksToBounds:': () => {},
			setNeedsDisplay: () => {},
		},
	});
	registerClass('DCDLabel', {
		methods: {
			'isKindOfClass:': (_, cls) => objc.className(cls as NativeObjectHandle) === 'DCDLabel',
			text: (self) => objc.getIvar(self, 'text'),
			'setText:': (self, text) => {
				objc.setIvar(self, 'text', text as string);
			},
			backgroundColor: (self) => objc.getIvar(self, 'color'),
			'setBackgroundColor:': (self, color) => {
				objc.setIvar(self, 'color', color as NativeObjectHandle);
			},
			superview: (self) => objc.getIvar(self, 'parent'),
			window: (self) => objc.getIvar(self, 'parent'),
			layer: (self) => objc.getIvar(self, 'layer'),
			isHidden: () => false,
			isOpaque: () => false,
			alpha: () => 1,
			'setOpaque:': () => {},
			frame: () => objc.struct('CGRect', { x: 0, y: 0, width: 20, height: 10 }),
			hash: () => 1,
		},
	});
	registerClass(tagClass, {
		methods: {
			layoutSubviews: () => {},
			subviews: (self) => [objc.getIvar(self, 'label') as NativeObjectHandle],
			layer: (self) => objc.getIvar(self, 'layer'),
		},
	});
});

afterEach(() => removeTagGradients());

test('label setters leave the original color alone until a tag view lays out', () => {
	const tag = create(tagClass, { layer: create('CAGradientLayer') });
	const label = create('DCDLabel', { parent: tag, layer: create('CAGradientLayer') });
	const red = create('UIColor');
	objc.setIvar(tag, 'label', label);

	expect(installTagGradients({ objc, dispose: () => {} }, { ...settings, appearances: {} })).toBe(
		true,
	);
	objc.invoke(tag, 'layoutSubviews', []);
	expect(inspectTagGradients().painted).toBe(0);

	setTagSettings(settings);
	objc.invoke(label, 'setText:', ['Admin']);
	objc.invoke(label, 'setBackgroundColor:', [red]);
	expect(objc.invoke(label, 'backgroundColor', [])).toBe(red);
	expect(inspectTagGradients().painted).toBe(0);

	objc.invoke(tag, 'layoutSubviews', []);
	expect(inspectTagGradients()).toEqual({ painted: 1, problems: [] });
	expect(objc.invoke(label, 'backgroundColor', [])).not.toBe(red);

	removeTagGradients();
	expect(objc.invoke(label, 'backgroundColor', [])).toBe(red);
});
