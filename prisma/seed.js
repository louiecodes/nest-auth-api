"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const adapter_mariadb_1 = require("@prisma/adapter-mariadb");
const argon = __importStar(require("argon2"));
const role_enum_1 = require("../src/enums/role.enum");
const adapter = new adapter_mariadb_1.PrismaMariaDb(process.env.DATABASE_URL);
const prisma = new client_1.PrismaClient({ adapter });
async function main() {
    const roleSuperAdmin = await prisma.role.upsert({
        where: { id: 1 },
        update: {},
        create: {
            name: role_enum_1.Role.SuperAdmin,
        },
    });
    const roleAdmin = await prisma.role.upsert({
        where: { id: 2 },
        update: {},
        create: {
            name: role_enum_1.Role.Admin,
        },
    });
    const roleUser = await prisma.role.upsert({
        where: { id: 3 },
        update: {},
        create: {
            name: role_enum_1.Role.User,
        },
    });
    const louie = await prisma.user.upsert({
        where: { email: 'louie@codes.com' },
        update: {},
        create: {
            email: 'louie@codes.com',
            password: await argon.hash('123456'),
            firstName: 'Louie',
            lastName: 'Codes',
            Role: {
                connect: {
                    id: 1,
                },
            },
        },
    });
    console.log({ roleSuperAdmin, roleAdmin, roleUser });
    console.log({ louie });
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
//# sourceMappingURL=seed.js.map