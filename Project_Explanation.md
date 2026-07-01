# URL Shortener Project Explanation 🚀

Bhai, is document mein poore project ka flow aur use ki gayi har technology ka reason easily samjhaya gaya hai taaki aapko har ek detail clear ho.

---

## 🛠️ Technology Stack (Kyun Use Kiya?)

1. **Node.js**: JavaScript ko browser ke bahar (server par) chalane ke liye. URL shortening mein bahut saari requests aati hain, aur Node.js ka asychronous I/O model (non-blocking) isse handle karne ke liye perfect hai.
2. **Express.js**: Node.js ka framework hai. Iski madad se APIs aur Routes (jaise `/api/shorten`) banana bahut aasan ho jata hai.
3. **MongoDB**: Ye ek NoSQL database hai. URLs ka koi fixed schema nahi hota, aur future mein analytics (kisne kab click kiya) add karna ho toh JSON type data (Documents) store karna MongoDB mein sabse fast aur flexible hota hai.
4. **Mongoose**: MongoDB aur Node.js ke beech ka bridge. Isne database model (`url.model.js`) banane aur data validation lagane mein madad ki hai.
5. **Redis**: **Game Changer!** Ye ek In-Memory database hai (RAM mein save hota hai). Jab koi aapke short link par click karta hai, toh hum MongoDB ki jagah direct Redis se URL nikalte hain. Isse redirect speed **lightning fast** ho jati hai aur database par load nahi padta.
6. **Docker**: Kyunki MongoDB aur Redis ko locally configure karna mushkil hota hai, humne `docker-compose` ka use kiya taaki dono databases background mein smooth tarike se start ho sakein.

---

## 📁 Project Structure (Architecture)

Humne project ko Modular (MVC style) banaya hai:

- `server.js`: Yeh aapke project ka main darwaza hai. Ye sabhi middlewares ko jodata hai aur server start karta hai.
- `config/db.js` & `config/redis.js`: Database ke connections yahan rakhe gaye hain taaki main server file clean rahe.
- `models/url.model.js`: Mongoose ka schema jisme bataya gaya hai ki database me data kaisa dikhega (originalUrl, shortCode, clicks).
- `controllers/url.controller.js`: Saara **Main Logic** (Dimag) yahan hai. Jaise URL ko check karna, naya short code generate karna, cache (Redis) me save karna, aur original URL par redirect karna.
- `routes/url.routes.js`: Ye batata hai ki kaunsi URL request pe kaunsa controller chalega.

---

## ⚙️ Ye Kaam Kaise Karta Hai? (API Flow)

### 1. URL Shorten Karna (`POST /api/shorten`)
Jab koi lamba URL bhejta hai:
- **Step 1:** Controller sabse pehle Redis (Cache) mein check karta hai ki kya ye URL pehle se chota kiya ja chuka hai? Agar haan, toh wahin se return kar deta hai.
- **Step 2:** Agar Cache mein nahi hai, toh MongoDB mein dhundhta hai.
- **Step 3:** Agar dono jagah nahi milta, toh `crypto` ka use karke ek 4 byte ka naya random code (jaise `362b2688`) banata hai.
- **Step 4:** Is naye code aur original URL ko MongoDB aur Redis dono mein aage ke liye save (cache) kar leta hai aur user ko de deta hai.

### 2. URL Redirect Karna (`GET /:shortCode`)
Jab user `localhost:5000/362b2688` open karta hai:
- **Step 1:** System MongoDB (jo thoda slow hai) ke paas jaane ke bajaye sidha **Redis** me dhundhta hai.
- **Step 2:** Kyunki data RAM (Redis) me mil jata hai, system turant user ko original website (e.g. YouTube) par phek (redirect kar) deta hai.
- **Step 3:** Background me chupchaap us URL ke `clicks` counter ko 1 se badha deta hai database me.

---

## 🏃 Kaise Run Karein?

1. Terminal me Docker chalayein (taaki Mongo aur Redis on ho jayein):
   ```bash
   docker-compose up -d
   ```
2. Node Server start karein:
   ```bash
   node server.js
   ```

*Ye document aapke project ki complete understanding ke liye banaya gaya hai. Aap ise padh kar aasani se kisi ko bhi project samjha sakte hain!*
