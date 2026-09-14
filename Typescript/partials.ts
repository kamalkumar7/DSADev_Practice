// Partial<T> — makes all properties optional

// 1. Basic Partial usage
interface User {
    id: number;
    name: string;
    email: string;
    age: number;
}

function updateUser(user: User, updates: Partial<User>): User {
    return { ...user, ...updates };
}

const user1: User = { id: 1, name: "Alice", email: "alice@example.com", age: 30 };
const updated = updateUser(user1, { name: "Alice Smith" });
console.log(updated); // { id: 1, name: "Alice Smith", email: "alice@example.com", age: 30 }


// 2. Form submission with Partial
interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    stock: number;
}

function saveProduct(formData: Partial<Product>): void {
    console.log("Saving product:", formData);
    // Only fields provided by user are sent to API
}

saveProduct({ title: "Laptop", price: 999 });
// Only title and price sent, not id, description, or stock


// 3. Partial vs Required
interface Settings {
    theme?: string;
    fontSize?: number;
    notifications?: boolean;
}

// All props are already optional, but Partial makes it explicit
function updateSettings(current: Settings, changes: Partial<Settings>): Settings {
    return { ...current, ...changes };
}

const settings: Settings = { theme: "dark" };
const newSettings = updateSettings(settings, { fontSize: 14 });
console.log(newSettings); // { theme: "dark", fontSize: 14 }


// 4. Constructor pattern with Partial
class Logger {
    level: string;
    format: string;
    output: string;

    constructor(config: Partial<Logger>) {
        this.level = config.level ?? "info";
        this.format = config.format ?? "json";
        this.output = config.output ?? "console";
    }
}

const logger1 = new Logger({ level: "debug" });
const logger2 = new Logger({ output: "file", format: "text" });
console.log(logger1); // Logger { level: "debug", format: "json", output: "console" }
console.log(logger2); // Logger { level: "info", format: "text", output: "file" }


// 5. API response mapping with Partial
interface Article {
    id: number;
    title: string;
    content: string;
    author: string;
    createdAt: string;
    updatedAt: string;
}

function mapArticlePreview(article: Partial<Article>) {
    return {
        title: article.title ?? "Untitled",
        author: article.author ?? "Anonymous",
        createdAt: article.createdAt ?? new Date().toISOString(),
    };
}

const preview = mapArticlePreview({ title: "TypeScript Tips", author: "Bob" });
console.log(preview); // { title: "TypeScript Tips", author: "Bob", createdAt: "..." }


// 6. Nested Partial
interface AppConfig {
    database?: {
        host: string;
        port: number;
        user: string;
    };
    cache?: {
        enabled: boolean;
        ttl: number;
    };
}

// Only top-level becomes partial, nested objects don't
function mergeConfig(base: AppConfig, overrides: Partial<AppConfig>): AppConfig {
    return {
        database: overrides.database ?? base.database,
        cache: overrides.cache ?? base.cache,
    };
}

const baseConfig: AppConfig = {
    database: { host: "localhost", port: 5432, user: "root" },
    cache: { enabled: true, ttl: 3600 },
};

const customConfig = mergeConfig(baseConfig, {
    database: { host: "prod-server", port: 5432, user: "root" },
});
console.log(customConfig); // database overridden, cache from base


// 7. Combining Partial with other utilities
const featureFlags: Partial<Record<"darkMode" | "newUI" | "beta", boolean>> = {
    darkMode: true,
    newUI: false,
    // beta is optional
};

console.log(featureFlags); // { darkMode: true, newUI: false }


// 8. Partial pick — update specific fields
function updateUserFields<K extends keyof User>(
    user: User,
    fields: Partial<Pick<User, K>>,
): User {
    return { ...user, ...fields };
}

const user2 = { id: 1, name: "Charlie", email: "charlie@example.com", age: 25 };
const updated2 = updateUserFields(user2, { name: "Charles", age: 26 });
console.log(updated2); // { id: 1, name: "Charles", email: "charlie@example.com", age: 26 }
