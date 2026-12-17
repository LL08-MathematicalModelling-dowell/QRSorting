import Datacubeservices from '../services/datacubeServices.js';

const datacube = new Datacubeservices(process.env.VITE_DATACUBE_API_KEY);
export async function createOrder(req, res) {
    try {
        console.log("Inside create order backend");
        console.log("This is the body:", req.body.customerName)

        let payload = {
            ...req.body,
            localtime: new Date().toISOString(),
        };

        try {
            payload.orderId = (payload.orderId).toLowerCase();
            console.log("ORDER ID:", payload.orderId);

            const dbID = process.env.MASTER_DATABASE_ID
            const orderId = payload.orderId
            const collId = orderId.slice(-4)
            console.log(`DATABASE ID is:${dbID}, collId is: ${collId}`);
            const response = await datacube.dataInsertion(dbID, collId, payload);
            if (response.success) {
                console.log('Order Details inserted successfully in datacube:', response);
                return res.status(200).json({ success: true, message: "Order sent for processing" });
            } else {
                console.error('Error inserting data:', response.error);
                return response
            }

        } catch (err) {
            console.error("❌ Failed to send order to Kafka", err);
            res.status(500).json({ error: "Failed to order" });
        }
    } catch (err) {
        console.error("❌ Failed to create order:", err);
        res.status(500).json({ error: "Failed to create order" });
    }
}

export async function getOrderDetails(req, res) {

    try {
        console.log("This is the query:", req.query)
        const orderId = req.query.orderId.toLowerCase();
        const collId = orderId.slice(-4)
        const filters = { "orderId": orderId };
        console.log("Filters:", filters);
        const results = await datacube.dataRetrieval(process.env.MASTER_DATABASE_ID, collId, JSON.stringify(filters));
        console.log(results)
        if (results.success && results.data.length > 0) {
            
            res.status(200).json({ success: true, message: "Retrieved order details successfully", orderDetails: results.data });
        } else {
            console.error("❌ Failed to get order details: 404");
            res.status(404).json({ success: false, message: "Order not found" });
        }

    } catch (err) {
        console.error("❌ Failed to get order details:", err);
        res.status(500).json({ error: "Failed to get order details" });
    }
}

// export async function getOrders(req, res) {

//     try {
//         const orderId = req.body.orderId;
//         const collId = orderId.slice(-4)
//         const filters = req.body.filters;

//         const results = await datacube.dataRetrieval(process.env.MASTER_DATABASE_ID, collId, filters);
//         if (results.success){
//             res.status(200).json({ success: true, message: "Retrieved scanner types successfully", orderDetails: results.data});
//         }else {
//             console.error("❌ Failed to get order details: 404");
//             res.status(404).json({ error: "Order not found" });
//         }

//     } catch (err) {
//         console.error("❌ Failed to get order details:", err);
//         res.status(500).json({ error: "Failed to get order details" });
//     }
// }

export async function updateOrderDetails(req, res) {

    try {
        const orderId = req.body.orderId.toLowerCase();
        const collId = orderId.slice(-4)
        const filters = { "orderId": orderId };
        const updateData = req.body.updateData;

        const results = await datacube.dataUpdate(process.env.MASTER_DATABASE_ID, collId, filters, updateData);
        if (results.success) {
            res.status(200).json({ success: true, message: "Order details updated successfully" });
        } else {
            console.error("❌ Failed to update order details: 404");
            res.status(404).json({ error: "Update failed" });
        }

    } catch (err) {
        console.error("❌ Failed to update order details:", err);
        res.status(500).json({ error: "Failed to update order details" });
    }
}

export async function uploadFile(req, res) {

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file provided. Check your field name (it should be 'file')."
            });
        }
        console.log("req.file", req.file)
        const filePath = req.file.path;
        const fileName = req.file.originalname;

        const result = await datacube.fileUpload(filePath, fileName);

        res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "File upload failed",
            error: error.message
        });
    }

};

export async function downloadFile(req, res) {
    try {
        const fileId = req.query.fileId;
        const result = await datacube.fileDownload(fileId);
        // console.log("File download result:", result);
        const fileData = {
            filename: result.info["filename"],
            content_type: result.info["content-type"],
            signed_url: result.info["signed_url"]
        }
        res.status(200).json({
            success: true,
            data: fileData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "File download failed",
            error: error.message
        });
    }
}