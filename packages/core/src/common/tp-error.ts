import {forceCast} from '../misc/type-util.js';

interface ErrorContext {
	alreadydisposed: undefined;
	invalidparams: {name: string};
	nomatchingcontroller: {key: string};
	nomatchingview: {params: Record<string, unknown>};
	notbindable: undefined;
	notcompatible: {id: string};
	propertynotfound: {name: string};
	shouldneverhappen: undefined;
}

type ErrorType = keyof ErrorContext;

interface Config<T extends ErrorType> {
	context?: ErrorContext[T];
	type: T;
}

type CreateMessage<T extends ErrorType> = (context: ErrorContext[T]) => string;

const CREATE_MESSAGE_MAP: {[key in ErrorType]: CreateMessage<key>} = {
	alreadydisposed: () => 'View has been already disposed',
	invalidparams: (context) => `Invalid parameters for '${context.name}'`,
	nomatchingcontroller: (context) =>
		`No matching controller for '${context.key}'`,
	nomatchingview: (context) =>
		`No matching view for '${JSON.stringify(context.params)}'`,
	notbindable: () => `Value is not bindable`,
	notcompatible: (context) => `Not compatible with  plugin '${context.id}'`,
	propertynotfound: (context) => `Property '${context.name}' not found`,
	shouldneverhappen: () => 'This error should never happen',
};

export class TpError<T extends ErrorType> extends Error {
	public static alreadyDisposed(): TpError<'alreadydisposed'> {
		return new TpError({type: 'alreadydisposed'});
	}

	public static notBindable(): TpError<'notbindable'> {
		return new TpError({
			type: 'notbindable',
		});
	}

	public static notCompatible(
		bundleId: string,
		id: string,
	): TpError<'notcompatible'> {
		return new TpError({
			type: 'notcompatible',
			context: {
				id: `${bundleId}.${id}`,
			},
		});
	}

	public static propertyNotFound(name: string): TpError<'propertynotfound'> {
		return new TpError({
			type: 'propertynotfound',
			context: {
				name: name,
			},
		});
	}

	public static shouldNeverHappen(): TpError<'shouldneverhappen'> {
		return new TpError({type: 'shouldneverhappen'});
	}

	public readonly message: string;
	public readonly name: string;
	public readonly stack?: string;
	public readonly type: ErrorType;

	constructor(config: Config<T>) {
		const message =
			CREATE_MESSAGE_MAP[config.type](forceCast(config.context)) ??
			'Unexpected error';
		super(message);
		this.message = message;
		this.name = this.constructor.name;
		this.type = config.type;
	}

	public toString(): string {
		return this.message;
	}
}
