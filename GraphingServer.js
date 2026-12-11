"use strict";

/*

    Prototype Server to send to Sherman.



*/

/* Boiler plate code. */

    const path = require("path");
    const express = require("express");
    const { MongoClient, ServerApiVersion } = require("mongodb");

    require("dotenv").config({
        path: path.resolve(__dirname, ".env"),
    });

    const app = express();

    //Ignores the ejs at the end.
    app.set("view engine", "ejs");

    app.set("views", __dirname);

/* End of boiler plate code. */


/*
    TO-DO:

    - Currently we do not yet grab the functions from the server. (STILL WIP.)

*/

class GraphTestServer {

    static async main() {

        /* Validate port argument. */

        if (process.argv.length !== 3 || process.argv[2] === "" || isNaN(Number(process.argv[2]))) {
            process.stdout.write("Usage: node graphTestServer.js <port>\n");
            process.exit(1);
        }

        const portNumber = Number(process.argv[2]);

        // See if this works.
            const databaseName = process.env.MONGO_DB_NAME || "CMSC335DB";
            const collectionName = process.env.MONGO_COLLECTION_NAME || "functions_collection";

            // --- --- --- ---

            const uri = process.env.MONGO_CONNECTION_STRING;
        // --- --- --- ---

        const prompt = "Stop to shutdown the server: ";

        // Check if we actually got the URI.
        if (!uri) {
            console.error("Critical Error, there is a missing MONGO_CONNECTION_STRING in .env");
            process.exit(1);
        }

        const client = new MongoClient(uri, { serverApi: ServerApiVersion.v1 });

        // Attempt to host website.

        try {
            // Start.
            await client.connect();
            const collection = client.db(databaseName).collection(collectionName);

            // Allows me to use a seperate CSS file.
            app.use(express.static("."));

            // This renders Graph_Display.ejs.
                app.get("/", (request, response) => {

                    response.render("Graph_Display");
                });

            // This is the code that grabs the function.

                app.get("/getfunctions", async (request, response) => {
                    try {
                        // Grabs all documents and turns them into an array of document objects.
                        const documents = await collection.find({}).toArray();

                        // Getting strings from MongoDB.
                        const expression_array = documents
                            .map((document) => document.function) // document.function is the function field you are grabbing from MongoDB.
                            .filter((expression) => typeof expression === "string" && expression.trim().length > 0);
                                                                                      // Eliminates whitespace, then checks if it's more than 0.
                        //Sends the array back.
                        response.json(["0", ...expression_array]);
                        // Decide whether to add the 0 myself in Graph_Display.ejs or leave this here.

                    } catch (error) {
                        // This only checks to see if there was an error, not if it actually returned an array of strings.
                        console.error("Error fetching functions from MongoDB:", error);
                        response.status(500).json({ error: "Failed to load functions from database" });
                    }
                }); // End of function.

            // This is strictly nessecary.
                app.listen(portNumber, () => {
                    console.log(`Web server running at http://localhost:${portNumber}`);
                    process.stdout.write(prompt);
                });

        } catch (error) {
            console.error("Startup / MongoDB connection error:", error);
            await client.close();
            process.exit(1);
        }

        /* Console command listener for graceful shutdown. */
        process.stdin.on("readable", async function () {
            const input = process.stdin.read();
            if (input !== null) {
                const command = input.toString().trim().toLowerCase();

                if (command === "stop") {
                    process.stdout.write("Shutting down the server\n");
                    await client.close();
                    process.exit(0);
                } else {
                    process.stdout.write(`Invalid command: ${command}\n`);
                }

                process.stdout.write(prompt);
                process.stdin.resume();
            }
        });

        
        // --- (End of Main) ---
    }

} // End of class.

GraphTestServer.main();