const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// Helper function to get date in local YYYY-MM-DD format
function getLocalDate(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

router.get('/daily', async (req, res) => {
    try {
        const today = getLocalDate(new Date());
        console.log('Getting DAILY report for:', today);
        
        const [customers] = await pool.query('SELECT COUNT(*) as count FROM Customer');
        const [products] = await pool.query('SELECT COUNT(*) as count FROM Product');
        
        const [sales] = await pool.query('SELECT COUNT(*) as count, SUM(totalAmountPaid) as total FROM Sale WHERE salesDate = ?', [today]);
        const [saleDetails] = await pool.query(`
            SELECT s.*, c.firstName, c.lastName, p.productName 
            FROM Sale s 
            LEFT JOIN Customer c ON s.customerNumber = c.customerNumber 
            LEFT JOIN Product p ON s.productCode = p.productCode 
            WHERE s.salesDate = ?
        `, [today]);
        
        res.json({
            period: `Daily - ${today}`,
            customers: customers[0].count,
            products: products[0].count,
            sales: sales[0].count,
            totalAmount: parseFloat(sales[0].total) || 0,
            saleDetails
        });
    } catch (error) {
        console.error('Daily report error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

router.get('/weekly', async (req, res) => {
    try {
        const today = new Date();
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const weekAgoStr = getLocalDate(weekAgo);
        const todayStr = getLocalDate(today);
        console.log('Getting WEEKLY report from:', weekAgoStr);
        
        const [customers] = await pool.query('SELECT COUNT(*) as count FROM Customer');
        const [products] = await pool.query('SELECT COUNT(*) as count FROM Product');
        
        const [sales] = await pool.query('SELECT COUNT(*) as count, SUM(totalAmountPaid) as total FROM Sale WHERE salesDate >= ?', [weekAgoStr]);
        const [saleDetails] = await pool.query(`
            SELECT s.*, c.firstName, c.lastName, p.productName 
            FROM Sale s 
            LEFT JOIN Customer c ON s.customerNumber = c.customerNumber 
            LEFT JOIN Product p ON s.productCode = p.productCode 
            WHERE s.salesDate >= ?
        `, [weekAgoStr]);
        
        res.json({
            period: `Weekly - ${weekAgoStr} to ${todayStr}`,
            customers: customers[0].count,
            products: products[0].count,
            sales: sales[0].count,
            totalAmount: parseFloat(sales[0].total) || 0,
            saleDetails
        });
    } catch (error) {
        console.error('Weekly report error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

router.get('/monthly', async (req, res) => {
    try {
        const today = new Date();
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthStartStr = getLocalDate(monthStart);
        const todayStr = getLocalDate(today);
        console.log('Getting MONTHLY report from:', monthStartStr);
        
        const [customers] = await pool.query('SELECT COUNT(*) as count FROM Customer');
        const [products] = await pool.query('SELECT COUNT(*) as count FROM Product');
        
        const [sales] = await pool.query('SELECT COUNT(*) as count, SUM(totalAmountPaid) as total FROM Sale WHERE salesDate >= ?', [monthStartStr]);
        const [saleDetails] = await pool.query(`
            SELECT s.*, c.firstName, c.lastName, p.productName 
            FROM Sale s 
            LEFT JOIN Customer c ON s.customerNumber = c.customerNumber 
            LEFT JOIN Product p ON s.productCode = p.productCode 
            WHERE s.salesDate >= ?
        `, [monthStartStr]);
        
        res.json({
            period: `Monthly - ${monthStartStr} to ${todayStr}`,
            customers: customers[0].count,
            products: products[0].count,
            sales: sales[0].count,
            totalAmount: parseFloat(sales[0].total) || 0,
            saleDetails
        });
    } catch (error) {
        console.error('Monthly report error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
