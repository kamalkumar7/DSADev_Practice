// Generics — reusable code that works with any type

// 1. Generic function — works with any type
function identity<T>(value: T): T {
    return value;
}

console.log(identity(42));           // 42
console.log(identity("hello"));      // "hello"
console.log(identity([1, 2, 3]));    // [1, 2, 3]


// 2. Generic array function
function getFirstElement<T>(arr: T[]): T {
    return arr[0];
}

console.log(getFirstElement([10, 20, 30]));        // 10
console.log(getFirstElement(["a", "b", "c"]));    // "a"


// 3. Generic class — container that holds any type
class Box<T> {
    private value: T;

    constructor(value: T) {
        this.value = value;
    }

    getValue(): T {
        return this.value;
    }

    setValue(value: T): void {
        this.value = value;
    }
}

const numberBox = new Box<number>(42);
console.log(numberBox.getValue()); // 42

const stringBox = new Box<string>("TypeScript");
console.log(stringBox.getValue()); // "TypeScript"


// 4. Generic pair — two different types
function createPair<A, B>(first: A, second: B): [A, B] {
    return [first, second];
}

const pair1 = createPair(1, "one");
const pair2 = createPair(true, { name: "John" });

console.log(pair1); // [1, "one"]
console.log(pair2); // [true, { name: "John" }]


// 5. Generic with constraints — T must have specific property
function getLength<T extends { length: number }>(value: T): number {
    return value.length;
}

console.log(getLength("hello"));      // 5 (string has length)
console.log(getLength([1, 2, 3]));    // 3 (array has length)
console.log(getLength({ length: 10 })); // 10 (object with length prop)
// console.log(getLength(42));         // Error: number doesn't have length


// 6. Generic with keyof — type-safe property access
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
    return obj[key];
}

const user = { name: "Alice", age: 30 };
console.log(getProperty(user, "name")); // "Alice"
console.log(getProperty(user, "age"));  // 30
// console.log(getProperty(user, "email")); // Error: "email" is not in user


// 7. Generic interface
interface Repository<T> {
    items: T[];
    add(item: T): void;
    remove(item: T): void;
    getAll(): T[];
}

class ArrayRepository<T> implements Repository<T> {
    items: T[] = [];

    add(item: T): void {
        this.items.push(item);
    }

    remove(item: T): void {
        this.items = this.items.filter(i => i !== item);
    }

    getAll(): T[] {
        return this.items;
    }
}

const userRepo = new ArrayRepository<string>();
userRepo.add("Alice");
userRepo.add("Bob");
console.log(userRepo.getAll()); // ["Alice", "Bob"]
userRepo.remove("Alice");
console.log(userRepo.getAll()); // ["Bob"]


// 8. Default generic type
function merge<T = string>(a: T, b: T): T[] {
    return [a, b];
}

console.log(merge(1, 2));           // [1, 2]
console.log(merge("a", "b"));       // ["a", "b"]
console.log(merge<number>(5, 10));  // [5, 10]
