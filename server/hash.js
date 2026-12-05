import bcrypt from 'bcrypt';

const passwordOwner = 'owner123';
const saltRounds = 10;

const hashOwner = await bcrypt.hash(passwordOwner, saltRounds);

console.log("=== OWNER HASH (COPY THIS) ===");
console.log(hashOwner);