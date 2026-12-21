import { createFinancialYear, decryptPayload } from "../utils/helper.js";
import Datacubeservices from '../services/datacubeServices.js';

const datacube = new Datacubeservices(process.env.VITE_DATACUBE_API_KEY);

export async function verifyMerchant(req, res) {

    try {
        console.log("This is the query:", req.query)
        const phone = req.query.phoneNumber;
        const filters = { "phoneNumber": phone };
        console.log("Filters:", filters);
        const results = await datacube.dataRetrieval(process.env.MASTER_DATABASE_ID, process.env.MERCHANT_COLL, JSON.stringify(filters));
        console.log(results)
        if (results.success && results.data.length > 0) {
            res.status(200).json({ success: true, message: "Verification successful", merchantDetails: results.data });
        } else {
            console.error("❌ Failed to get merchant details: 404");
            res.status(404).json({ success: false, message: "Failed to get merchant details" });
        }

    } catch (err) {
        console.error("❌ Failed to get merchant details:", err);
        res.status(500).json({ error: "Failed to get merchant details" });
    }
}

export async function registerMerchant(req, res) {
    console.log("This is the body:", req.body)

    let payload = {
        ...req.body,
        localtime: new Date().toISOString(),
    };
    try {
        console.log("This is the merchant data to be saved:", payload)

        const response = await datacube.dataInsertion(process.env.MASTER_DATABASE_ID, process.env.MERCHANT_COLL, payload);
        if (response.success) {
            console.log('Merchant Details inserted successfully in datacube:', response);
            return res.status(201).json({ success: true, message: "Merchant registeration successful" });
        } else {
            console.error('Error inserting data:', response.error);
            return res.status(400).json({ success: false, message: "Failed to register merchant" });
        }

    } catch (err) {
        console.error("❌ Failed to save details to datacube", err);
        res.status(500).json({ error: "Failed to register" });
    }
}

export async function decryptPayloadController(req, res) {
    console.log("Decryption token received")
    const { id } = req.body;
    console.log("id:", id);

    if (!id) {
        return res.status(400).json({
            success: false,
            message: "Id is required"
        });
    }

    try {
        const decryptedPayload =  await decryptPayload(id);

        console.log("Decrypted Payload:", decryptedPayload);

        res.status(200).json({
            success: true,
            message: "Payload decrypted successfully",
            payload: decryptedPayload
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
}