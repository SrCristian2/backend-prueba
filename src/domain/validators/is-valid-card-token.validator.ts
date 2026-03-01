import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isValidCardToken', async: false })
export class IsValidCardTokenConstraint implements ValidatorConstraintInterface {
  validate(token: any): boolean {
    if (typeof token !== 'string') {
      return false;
    }

    const tokenPattern = /^[a-zA-Z0-9_-]{20,}$/;
    return tokenPattern.test(token);
  }

  defaultMessage(): string {
    return 'Card token must be a valid tokenized payment string';
  }
}

export function IsValidCardToken(validationOptions?: ValidationOptions) {
  return function (target: Object, propertyName: string) {
    registerDecorator({
      target: target.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidCardTokenConstraint,
    });
  };
}
