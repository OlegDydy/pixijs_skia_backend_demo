export type MaybeGetter<T> = (() => T) | T;

export function value<T>(getter: MaybeGetter<T>): T {
	if (typeof getter == 'function') return (getter as () => T)();

	return getter;
}
