const bcrypt = require('bcrypt');

async function resetPassword() {
  try {
    const password = 'admin123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('Generated hash for admin123:', hashedPassword);
  } catch (error) {
    console.error('Error generating hash:', error);
  }
}

resetPassword();