import * as assert from 'assert';
import {describe, it} from 'mocha';

import {TpError} from './tp-error.js';

describe(TpError.name, () => {
	it('should instanciate for invalid parameters', () => {
		const e = new TpError({
			context: {
				name: 'foo',
			},
			type: 'invalidparams',
		});

		assert.strictEqual(e.type, 'invalidparams');
	});

	it('should be a native error for every error type', () => {
		const errors = [
			TpError.alreadyDisposed(),
			new TpError({type: 'invalidparams', context: {name: 'foo'}}),
			new TpError({type: 'nomatchingcontroller', context: {key: 'foo'}}),
			new TpError({type: 'nomatchingview', context: {params: {view: 'foo'}}}),
			TpError.notBindable(),
			TpError.notCompatible('foo', 'bar'),
			TpError.propertyNotFound('foo'),
			TpError.shouldNeverHappen(),
		];

		errors.forEach((error) => {
			assert.ok(error instanceof Error, error.type);
			assert.ok(error instanceof TpError, error.type);
			assert.strictEqual(error.name, 'TpError');
			assert.strictEqual(error.toString(), error.message);
		});
	});

	it('should preserve the error when normalized by downstream code', () => {
		const original = TpError.notBindable();
		const normalize = (value: unknown): Error =>
			value instanceof Error ? value : new Error(String(value));
		const normalized = normalize(original);

		assert.strictEqual(normalized, original);
		assert.strictEqual(normalized.message, 'Value is not bindable');
	});

	it('should include the error name and message in its native stack', () => {
		const error = TpError.propertyNotFound('foo');

		assert.ok(error.stack?.includes("TpError: Property 'foo' not found"));
	});

	it('should use message for toString()', () => {
		const e = TpError.shouldNeverHappen();
		assert.strictEqual(e.message, e.toString());
	});
});
