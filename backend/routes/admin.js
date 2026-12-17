import { Router } from "express";
import { verifyMerchant, registerMerchant, decryptPayloadController } from "../controllers/admin.js";

const router = Router();

router.get("/verify", verifyMerchant);
router.post("/register", registerMerchant)
router.post("/decrypt", decryptPayloadController)

export default router;