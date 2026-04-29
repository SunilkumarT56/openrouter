import index from "./src/index.html";
console.log("Type of index:", typeof index);
console.log("Is index a Response?", index instanceof Response);
console.log("Index keys:", Object.keys(index));
