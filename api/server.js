const express = require('express');
const Datastore = require('nedb-promises');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// NeDB connection
const dbPath = path.resolve(__dirname, '../db/phonedb.db');
const db = Datastore.create({ filename: dbPath, autoload: true });


db.ensureIndex({ fieldName: 'phone', unique: true }).catch(err => {
  console.error('Index creation error:', err);
});


function validatePhoneNumber(phone) {
  
  if (!/^\d{6}$/.test(phone)) {
    return { isValid: false, message: 'Telefon numarası 6 haneli olmalıdır' };
  }

  const digits = phone.split('').map(Number);

  
  const hasNonZeroDigit = digits.some(digit => digit !== 0);
  if (!hasNonZeroDigit) {
    return { isValid: false, message: 'En az bir rakam 0\'dan farklı olmalıdır' };
  }

  
  const sumFirstThree = digits[0] + digits[1] + digits[2];
  const sumLastThree = digits[3] + digits[4] + digits[5];
  const sumFirstEqualsLast = sumFirstThree === sumLastThree;

 
  const sumOdd = digits[0] + digits[2] + digits[4];
  const sumEven = digits[1] + digits[3] + digits[5];
  const sumOddEqualsEven = sumOdd === sumEven;

  const isValid = hasNonZeroDigit && sumFirstEqualsLast && sumOddEqualsEven;

  return {
    isValid,
    rules: {
      hasNonZeroDigit,
      sumFirstEqualsLast,
      sumOddEqualsEven
    },
    message: isValid ? 'Geçerli telefon numarası' : 'Geçersiz telefon numarası'
  };
}


app.post('/phone/validate', (req, res) => {
  try {
    const { number } = req.body;

    if (!number || typeof number !== 'string') {
      return res.status(400).json({
        status: 'error',
        message: 'Geçersiz istek. number alanı gereklidir.'
      });
    }

    const validation = validatePhoneNumber(number);

    res.json({
      number,
      ...validation
    });
  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({ status: 'error', message: 'Sunucu hatası' });
  }
});


app.post('/registration', async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        status: 'denied',
        message: 'Tüm alanlar (ad, email, telefon) gereklidir.'
      });
    }

    const validation = validatePhoneNumber(phone);

    if (!validation.isValid) {
      return res.status(422).json({
        status: 'denied',
        message: validation.message,
        isValid: false
      });
    }

    try {
      const doc = await db.insert({
        name,
        email,
        phone,
        created_at: new Date()
      });

      res.status(201).json({
        status: 'accepted',
        message: 'Telefon numarası geçerli, kayıt başarıyla oluşturuldu.',
        data: {
          id: doc._id,
          name: doc.name,
          email: doc.email,
          phone: doc.phone,
          createdAt: doc.created_at
        }
      });
    } catch (dbError) {
      if (dbError.errorType === 'uniqueViolated') {
        return res.status(409).json({
          status: 'denied',
          message: 'Bu telefon numarası zaten kayıtlı.',
          isValid: false
        });
      }
      throw dbError;
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Sunucu hatası oluştu.'
    });
  }
});


app.get('/phone/count', (req, res) => {
  try {
    let count = 0;
    const validNumbers = [];

    for (let i = 0; i <= 999999; i++) {
      const phone = i.toString().padStart(6, '0');
      const validation = validatePhoneNumber(phone);
      if (validation.isValid) {
        count++;
        validNumbers.push(phone);
      }
    }

    res.json({
      totalValidNumbers: count,
      message: `Kasaba kurallarına uyan toplam ${count} farklı telefon numarası bulunmaktadır.`,
      validNumbers: validNumbers.slice(0, 100)
    });
  } catch (error) {
    console.error('Count error:', error);
    res.status(500).json({ status: 'error', message: 'Sunucu hatası' });
  }
});

//last 10
app.get('/registrations', async (req, res) => {
  try {
    const docs = await db.find({}).sort({ created_at: -1 }).limit(10);

    res.json({
      status: 'success',
      data: docs
    });
  } catch (error) {
    console.error('Get registrations error:', error);
    res.status(500).json({ status: 'error', message: 'Sunucu hatası' });
  }
});


app.get('/health', (req, res) => {
  res.json({ status: 'API is running' });
});


app.get('/', (req, res) => {
  res.json({
    message: 'Telefon Numarası Doğrulama API',
    endpoints: {
      validate: 'POST /api/phone/validate',
      register: 'POST /api/registration',
      count: 'GET /api/phone/count',
      registrations: 'GET /api/registrations',
      health: 'GET /health'
    }
  });
});

app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
  console.log('Using NeDB (file-based database)');
});