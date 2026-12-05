/*
    Don't forget! Remove the node_modules folder
    before you submit!
*/

"use strict";

/* Boiler plate code. */

    //Our imports:
    
    const path = require("path");

    /* File System. */
        const fs = require("fs");

    /* The infastructure that handles server requests like get and post, etc. */
        const express = require("express");
            /* We actually have to create the app. */
                const app = express();

            /* This is a function attached to the object we just created,
            and we're bassically saying "This is the ending of our files."*/
                app.set("view engine", "ejs");

                /* Has to come after path. */
                app.set("views", __dirname);

    /* The program that translates incoming and outgoing data. */
        const bodyParser = require("body-parser");

                /* This sets up the middleware as we discussed. */
                app.use(bodyParser.urlencoded({ extended: false }));

    /* MongoDB and Credentials. */
        
        require("dotenv").config({
        path: path.resolve(__dirname, ".env"),
        // This is the same thing you copied.
        });
    
        const { MongoClient, ServerApiVersion } = require("mongodb");

    /* math. */
        const math = require("mathjs");

/* End of boiler plate code. */

/*
    Review:
        What does __dirname do again? 
*/

class Graphing{

    /* Variables. */

    /* Functions. */

    
        /* 
            Whatever x you input, you get y out.
            
              You must use x in the expression (string)
            you want to pass in.
        */

        /*
              NaN or Infinity (such as dividing by 0 or Math.sqrt(-1))
            Implement catch cases.

            Return error? Then try catch?
        */

        static doMath(x, expression){

                // Something to do all math.
                return math.evaluate(expression, { x: x });
        }

    /* Main function responsible for everything. */
    static async main(){

        /* Assume for now that there's no arguments you have to worry about. */

        /* All gets and posts go inside of here. */



    }
}

/* End of class. */

/* Call this function to execute the rest of the code. */
summerCampServer.main();

/* NOTES: */

