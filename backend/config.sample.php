<?php
// Copy this file to config.php (same folder) on Hostinger and fill it in.
// config.php holds passwords: never put it on GitHub. It is already in .gitignore.
return [
    // From Hostinger: Databases > Management > create a database and a user.
    'db' => [
        'host' => 'localhost',
        'name' => 'u123456789_etricks',
        'user' => 'u123456789_etricks',
        'pass' => 'PUT-THE-DATABASE-PASSWORD-HERE',
    ],

    // Only these websites may call the API from a browser.
    'allowed_origins' => ['https://etricks.co', 'https://www.etricks.co'],

    // Who gets the "new enquiry" email, and the address it is sent from.
    // Create this mailbox in Hostinger first.
    'notify_email' => 'hello@etricks.co',
    'mail_from' => 'hello@etricks.co',
    'mail_enabled' => true,

    // Also email the visitor a "we received your request" note for call bookings.
    'confirm_to_visitor' => false,

    // Must match BOOKING in src/data.js on the website.
    'booking' => [
        'days' => [1, 2, 3, 4, 5, 6], // 0 = Sunday ... 6 = Saturday
        'slots' => ['10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM',
                    '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM', '12:00 AM', '1:00 AM', '2:00 AM'],
        'max_days_ahead' => 45,
    ],

    // Two long random texts. Make them up yourself (40+ letters and numbers) and keep them secret.
    'ip_salt' => 'PUT-A-LONG-RANDOM-TEXT-HERE',
    'setup_token' => 'PUT-ANOTHER-LONG-RANDOM-TEXT-HERE', // used once to choose the inbox password
];
