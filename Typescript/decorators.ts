// Decorators — functions that modify classes, methods, properties, or parameters

// Enable: "experimentalDecorators": true in tsconfig.json


// 1. Class decorator — adds metadata or modifies the class
function Sealed(constructor: Function) {
    Object.seal(constructor);
    Object.seal(constructor.prototype);
}

@Sealed
class BankAccount {
    balance: number = 0;

    deposit(amount: number) {
        this.balance += amount;
    }
}

const account = new BankAccount();
account.deposit(100);
console.log(account.balance); // 100


// 2. Class decorator factory — decorator that accepts arguments
function Logger(prefix: string) {
    return function (constructor: Function) {
        console.log(`${prefix} class created: ${constructor.name}`);
    };
}

@Logger("INFO:")
class User {
    constructor(public name: string) {}
}

const user1 = new User("Alice"); // INFO: class created: User


// 3. Method decorator — wraps a method with extra behavior
function Log(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;

    descriptor.value = function (...args: any[]) {
        console.log(`Calling ${propertyKey} with`, args);
        const result = original.apply(this, args);
        console.log(`${propertyKey} returned`, result);
        return result;
    };

    return descriptor;
}

class Calculator {
    @Log
    add(a: number, b: number): number {
        return a + b;
    }
}

const calc = new Calculator();
calc.add(3, 5);
// Calling add with [3, 5]
// add returned 8


// 4. Method decorator — readonly (prevents overriding)
function Readonly(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    descriptor.writable = false;
    return descriptor;
}

class Circle {
    constructor(public radius: number) {}

    @Readonly
    area(): number {
        return Math.PI * this.radius ** 2;
    }
}

const circle = new Circle(5);
console.log(circle.area()); // 78.53...


// 5. Property decorator — tracks property definitions
function Required(target: any, propertyKey: string) {
    console.log(`Property "${propertyKey}" is marked as required on ${target.constructor.name}`);
}

class Product {
    @Required
    name: string = "";

    @Required
    price: number = 0;
}

const product = new Product();
// Property "name" is marked as required on Product
// Property "price" is marked as required on Product


// 6. Parameter decorator — marks specific parameters
function Validate(target: any, methodName: string, paramIndex: number) {
    console.log(`Parameter at index ${paramIndex} in ${methodName} is validated`);
}

class OrderService {
    placeOrder(@Validate userId: string, @Validate itemId: number) {
        console.log(`Order placed by ${userId} for item ${itemId}`);
    }
}

const service = new OrderService();
service.placeOrder("user_42", 101);


// 7. Decorator stacking — multiple decorators on one method (applied bottom-up)
function First(target: any, key: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function (...args: any[]) {
        console.log("First decorator");
        return original.apply(this, args);
    };
    return descriptor;
}

function Second(target: any, key: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function (...args: any[]) {
        console.log("Second decorator");
        return original.apply(this, args);
    };
    return descriptor;
}

class Demo {
    @First
    @Second
    greet() {
        console.log("Hello!");
    }
}

const demo = new Demo();
demo.greet();
// Second decorator  ← applied first (innermost)
// First decorator   ← applied second (outermost)
// Hello!
