"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const inventoryController_1 = require("../controllers/inventoryController");
const router = express_1.default.Router();
router.get("/", inventoryController_1.getAllItems);
router.post("/", inventoryController_1.addItem);
router.put("/:id", inventoryController_1.updateItem);
router.delete("/:id", inventoryController_1.softDeleteItem);
router.post("/restore/:id", inventoryController_1.restoreItem);
exports.default = router;
