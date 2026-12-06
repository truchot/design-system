/**
 * Le résultat d'une lecture qui peut échouer : une valeur, ou l'erreur à montrer.
 * Juste ce que le moteur de formules utilise, sans dépendance. Lire `value`
 * d'un échec, ou `error` d'un succès, est une erreur de programmation : elle lève.
 */
export interface Result<T, E> {
  readonly isSuccess: boolean;
  readonly isFailure: boolean;
  readonly value: T;
  readonly error: E;
}

class Outcome<T, E> implements Result<T, E> {
  private constructor(
    readonly isSuccess: boolean,
    private readonly _value: T | undefined,
    private readonly _error: E | undefined,
  ) {}

  get isFailure(): boolean {
    return !this.isSuccess;
  }

  get value(): T {
    if (!this.isSuccess) throw new Error('Result: value read from a failure');
    return this._value as T;
  }

  get error(): E {
    if (this.isSuccess) throw new Error('Result: error read from a success');
    return this._error as E;
  }

  static success<T, E>(value: T): Result<T, E> {
    return new Outcome<T, E>(true, value, undefined);
  }

  static failure<T, E>(error: E): Result<T, E> {
    return new Outcome<T, E>(false, undefined, error);
  }
}

export const Result = {
  success: <T, E = never>(value: T): Result<T, E> => Outcome.success<T, E>(value),
  failure: <E, T = never>(error: E): Result<T, E> => Outcome.failure<T, E>(error),
};
