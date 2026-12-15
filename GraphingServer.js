/*

    NOTES: 

    Don't forget! Remove the node_modules folder
    before you submit!

    - Ask Sherman to fix API_KEY bug.

*/

    "use strict";

    /* Boiler plate code. */

        //Our imports:

        const path = require("path");

        /* File System. */
            const fs = require("fs");

        const mongoose = require("mongoose");

        /* The infastructure that handles server requests like get and post, etc. */
            const express = require("express");
                /* We actually have to create the app. */
                    const app = express();

        
        /* Is this the middleware? - Tim. */
            app.use(express.urlencoded({ extended: true }));
           
        /* This sets up the router. */
            const equationRouter = express.Router();
            const portNumber = 3000;
            app.use("/equations", equationRouter);

        /* This is a function attached to the object we just created,
        and we're bassically saying "This is the ending of our files."*/
            app.set("view engine", "ejs");
        /* Has to come after path. */
            app.set("views", __dirname);

        // Credentials.
            require("dotenv").config({
            path: path.resolve(__dirname, ".env"),
            });

        // Sherman says we no longer need this.
        // const { MongoClient, ServerApiVersion } = require("mongodb");

        /* For doing math. */
            const math = require("mathjs");

        /* Schema for getting data from MongoDB.
        
           NOTES:
            If I want to use my database (Tim) change to "function" instead.
        */
            const equationSchema = new mongoose.Schema({
                equation: String
            });

            const Equation = mongoose.model("Equation", equationSchema);


/* End of boiler plate code. */

let displayWeather = true;
const SHERMAN_API_KEY = "49c9d02d61724f8c9ee164202261112";

class GraphingServer{

    /* Main function responsible for everything. */
    static async main(){

        // Allows me to use a seperate CSS file. (DO NOT REMOVE!)
        app.use(express.static("."));

        /* All paths. */

            await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
            console.log("Connected to MongoDB");


            /* All gets and posts go under here. */

                equationRouter.get("/add", (req, res) => {
                    res.render("Add_Equation", {
                        message: null //What does this do? - Tim.
                    });
                });

                equationRouter.post("/add", async (req, res) => {
                    const newEq = new Equation({
                        equation: req.body.equation
                    });
                    await newEq.save();
                    res.render("Add_Equation", {
                        message: `${req.body.equation} was added successfully!`
                    });
                });

                equationRouter.get("/delete", async (req, res) => {
                    const equations = await Equation.find({});
                    res.render("Delete_Equation", {
                        equations: equations
                    })
                });

                equationRouter.post("/delete", async (req, res) => {
                    await Equation.findByIdAndDelete(req.body.id);
                    res.redirect("/equations/delete");
                });

                // Tim Prototype.

                    equationRouter.get("/delete-all", async (req, res) => {
                        const equations = await Equation.find({});
                        res.render("Delete_All");
                    });

                    equationRouter.post("/delete-all", async (req, res) => {
                        await Equation.deleteMany({});
                        res.redirect("/");
                    });

                // --- --- --- ---

                app.get("/", async (req, res) => {
                    const equations = await Equation.find({});
                    res.render("Graph_Display", {
                        equations: equations
                    })
                });
                
            // --- --- --- ---

                /*
                    I need a way to get the temperatures,
                    without having Sherman's password inside
                    of the browser program.
                                                      - Tim.

                    Because the BROWSER cannot access .env like so
                    
                        const API_KEY = "49c9d02d61724f8c9ee164202261112";
                    
                    , only the SERVER can.
                
                    This is the code that grabs the weekly
                    temperatures.
                */
                app.get("/getTemperatures", async (request, response) => {

                    try {

                        let API_KEY;

                        // If displayWeather is true, then-
                        if( displayWeather == true ){
                            //I'm sorry Sherman, but it litterally won't work unless I paste the raw password here
                            //You can try and figure out this bug, I just can't right now.
                            API_KEY = SHERMAN_API_KEY;
                        }
                        // Else do this.
                        else{
                            API_KEY = null;
                        }

                        const res = await fetch(
                        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=London&days=7`
                        );

                        // Coverts JSON to JavaScript Object.
                        const data = await res.json();

                        // You could get the daily averages like this:
                        const weeklyTemperature = data.forecast.forecastday.map(entry => entry.day.avgtemp_f);                                
                        
                        //Sends the array back as JSON text.
                        response.json(weeklyTemperature);

                    } catch (error) {
                        // This only checks to see if there was an error, not if it actually returned an array.
                        console.error("Unable to load temperatures from API:", error);
                        response.status(500).json({ error: "Failed to load functions from API!" });
                    }

                }); // End of function.

                equationRouter.post("/turnWeatherON_OFF", async (request, response) => {

                    displayWeather = !displayWeather;
                    response.redirect("/");

                });

                // Gives message when server is running.
                app.listen(portNumber, () => {
                    console.log(`Server running on port ${portNumber}`);
                });

                // Allows me to stop program in terminal.
                const prompt = "Stop to shutdown the server: ";

                process.stdin.on("readable", async function () {
                    const input = process.stdin.read();
                    if (input !== null) {
                        const command = input.toString().trim().toLowerCase();

                        if (command === "stop") {
                            process.stdout.write("Shutting down the server\n");
                            await mongoose.connection.close();
                            process.exit(0);
                        } else {
                            process.stdout.write(`Invalid command: ${command}\n`);
                        }

                        process.stdout.write(prompt);
                        process.stdin.resume();
                    }
                });


                } // End of main.
            }

/* End of class. */

/* Call this function to execute the rest of the code. */
GraphingServer.main();
