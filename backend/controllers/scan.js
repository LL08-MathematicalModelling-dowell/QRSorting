import Datacubeservices from '../services/datacubeServices.js';
import { formatDate } from '../utils/helper.js';

const datacube = new Datacubeservices(process.env.VITE_DATACUBE_API_KEY);
export async function createScan(req, res) {
    const data = {
        ...req.body,
        dataType: "newScan"
    };
    data.orderId = (data.orderId).toLowerCase();
    const dbID = process.env.SCAN_DATABASE_ID
    const datetime = new Date(data.scannedAt)
    const collId = formatDate(datetime)
    console.log(`Datetime: ${datetime}`);
    console.log(`DATABASE ID is:${dbID}, collId is: ${collId}`);
    const response = await datacube.dataInsertion(dbID, collId, data);
    if (response.success) {
        console.log('Scan inserted successfully in datacube:', response);
        return res.status(200).json({ success: true, message: "Scan saved successfully" });
    } else {
        console.error('Error inserting scanneddata:', response.error);
        return res.status(400).json({ success: false, message: "Failed to save scan" });
    }
    
}

export async function getScansForDate(req, res) {
    
    try {
        const orderId = req.query.orderId.toLowerCase();
        const datetime = new Date(req.query.date)
        const collId = formatDate(datetime)
        const filters = {"orderId": orderId};
        console.log("Filters:", filters);
        const results = await datacube.dataRetrieval(process.env.SCAN_DATABASE_ID, collId, JSON.stringify(filters));
        if (results.success){
            res.status(200).json({ success: true, message: "Retrieved scanned data successfully", scanDetails: results.data});
        }else {
            console.error("❌ Failed to get scanned data: 404");
            res.status(404).json({ success: false, message: "OrderId not found" });
        }
        
    } catch (err) {
        console.error("❌ Failed to get scanned data:", err);
        res.status(500).json({ error: "Failed to get scanned data" });
    }
}

//to do: get all scans for a day