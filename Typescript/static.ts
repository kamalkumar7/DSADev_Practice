// static keyword in TypeScript

// 1. Static property — shared across all instances, not per-object
class Counter {
    static count: number = 0;
    name: string;

    constructor(name: string) {
        this.name = name;
        Counter.count++;
    }

    static getCount(): string {
        return `Total instances created: ${Counter.count}`;
    }
}

const c1 = new Counter("Alice");
const c2 = new Counter("Bob");
const c3 = new Counter("Charlie");

console.log(Counter.getCount()); // Total instances created: 3
// console.log(c1.count);        // Error: Property 'count' is a static member


// 2. Static method — utility/factory method that doesn't need `this`
class MathHelper {
    static square(n: number): number {
        return n * n;
    }

    static cube(n: number): number {
        return n * n * n;
    }

    static isPrime(n: number): boolean {
        if (n < 2) return false;
        for (let i = 2; i <= Math.sqrt(n); i++) {
            if (n % i === 0) return false;
        }
        return true;
    }
}

console.log(MathHelper.square(5));   // 25
console.log(MathHelper.cube(3));     // 27
console.log(MathHelper.isPrime(17)); // true


// 3. Singleton pattern using static
class Config {
    private static instance: Config;
    private settings: Record<string, string> = {};

    private constructor() {}

    static getInstance(): Config {
        if (!Config.instance) {
            Config.instance = new Config();
        }
        return Config.instance;
    }

    set(key: string, value: string): void {
        this.settings[key] = value;
    }

    get(key: string): string | undefined {
        return this.settings[key];
    }
}

const config1 = Config.getInstance();
const config2 = Config.getInstance();
config1.set("theme", "dark");

console.log(config2.get("theme")); // "dark" — same instance
console.log(config1 === config2);  // true


// 4. Static with inheritance — static members are inherited
class Animal {
    static kingdom: string = "Animalia";

    static describe(): string {
        return `Kingdom: ${this.kingdom}`;
    }
}

class Dog extends Animal {
    static species: string = "Canis lupus familiaris";
}

console.log(Animal.describe());   // Kingdom: Animalia
console.log(Dog.kingdom);         // Animalia — inherited
console.log(Dog.species);         // Canis lupus familiaris


// 5. Static block (TS 4.4+) — runs once when the class is first loaded
class DatabasePool {
    static maxConnections: number;
    static connectionString: string;

    static {
        // runs once when the class is loaded — good for multi-step initialization
        DatabasePool.maxConnections = 10;
        DatabasePool.connectionString = "localhost:5432/dev";
        console.log("DatabasePool initialized");
    }
}

console.log(DatabasePool.maxConnections);   // 10
console.log(DatabasePool.connectionString); // localhost:5432/dev
