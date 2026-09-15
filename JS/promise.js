// A reusable function that simulates an async task (e.g. an API call)
// Returns a Promise that resolves or rejects after a given delay
function asyncTask(name, delay, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(`${name} failed`);
      } else {
        resolve(`${name} completed`);
      }
    }, delay);
  });
}

// All 3 promises start immediately (in parallel) — NOT one after another
const promise1 = asyncTask("Task 1", 1000); // finishes in 1s
const promise2 = asyncTask("Task 2", 2000); // finishes in 2s
const promise3 = asyncTask("Task 3", 1500); // finishes in 1.5s

// Promise.all waits for ALL promises to resolve
// Total wait = slowest task = 2s (NOT 1+2+1.5 = 4.5s)
// If ANY one rejects, .catch fires immediately and the rest are ignored
Promise.all([promise1, promise2, promise3])
  .then(results => {
    // results is an array in the same order as the input, regardless of which finished first
    console.log("All tasks completed:");
    console.log(results); // ["Task 1 completed", "Task 2 completed", "Task 3 completed"]
  })
  .catch(error => {
    // Only the FIRST rejection is caught; Promise.all short-circuits on failure
    console.error("At least one task failed:");
    console.error(error);
  });


// ─── Other Promise combinators ───────────────────────────────────────────────

// Promise.allSettled — waits for ALL, never short-circuits on failure
// Use when you want results of every task, even failed ones
Promise.allSettled([
  asyncTask("A", 500),
  asyncTask("B", 800, true), // this one fails
  asyncTask("C", 300),
]).then(results => {
  results.forEach(r => {
    if (r.status === "fulfilled") console.log("OK:", r.value);
    else console.log("FAIL:", r.reason);
  });
});

// Promise.race — resolves/rejects as soon as the FIRST promise settles
// Use for timeouts or taking the fastest response
Promise.race([
  asyncTask("Fast", 300),
  asyncTask("Slow", 1000),
]).then(winner => {
  console.log("Race winner:", winner); // "Fast completed"
});

// Promise.any — resolves with the FIRST successful result, ignores rejections
// Only rejects if ALL promises fail
Promise.any([
  asyncTask("X", 500, true),  // fails
  asyncTask("Y", 800),        // succeeds
  asyncTask("Z", 200, true),  // fails
]).then(first => {
  console.log("First success:", first); // "Y completed"
}).catch(() => {
  console.log("All failed");
});
