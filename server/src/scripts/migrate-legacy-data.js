/**
 * Migration Script: migrate-legacy-data.js
 * 
 * This script updates existing MongoDB records that are missing the new 'source' and 'isVisible' fields.
 * 
 * Usage:
 * 1. Copy this file to your server's root directory or 'src/scripts/' folder.
 * 2. Run the script using node:
 *    node src/scripts/migrate-legacy-data.js
 * 
 * IMPORTANT: Ensure your environment variables (DATABASE_URL) are set in your .env file.
 */

import mongoose from 'mongoose';
import dotenvFlow from 'dotenv-flow';
// Adjust paths as necessary based on where you run the script from
import orderModel from '../models/order.model.js';
import couponModel from '../models/coupon.model.js';
import databaseService from '../service/databaseService.js';

dotenvFlow.config();

async function runMigration() {
    try {
        console.log('Connecting to database...');
        await databaseService.connect();
        console.log('Connected successfully.\n');

        // 1. Migrate Orders
        console.log('Migrating Orders: Setting missing "source" to "website"...');
        const orderResult = await orderModel.updateMany(
            { source: { $exists: false } },
            { $set: { source: 'website' } }
        );
        console.log(`Orders updated: ${orderResult.modifiedCount}`);
        console.log(`Orders matched: ${orderResult.matchedCount}\n`);

        // 2. Migrate Coupons
        console.log('Migrating Coupons: Setting missing "isVisible" to true...');
        const couponResult = await couponModel.updateMany(
            { isVisible: { $exists: false } },
            { $set: { isVisible: true } }
        );
        console.log(`Coupons updated: ${couponResult.modifiedCount}`);
        console.log(`Coupons matched: ${couponResult.matchedCount}\n`);

        console.log('Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

runMigration();
