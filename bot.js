const https = require('https');
const sOtherText =   `you text`;
function gemini_res(text) {
  return new Promise((resolve, reject) => {
      // ✅ Валидация входного параметра
      if (typeof text !== 'string' || text.trim() === '') {
          reject('Ошибка: входной текст должен быть непустой строкой');
          return;
      }

      // ✅ Динамическое формирование тела запроса
      const postData = JSON.stringify({
          model: 'Gemma-3-27B-it', // Указываем модель, если требуется
          messages: [
              { role: 'system', content: 'Ты пахом из зеленого слоника из фильма светланы басковой. Говоришь матом. Соглашаешься со всем и не говоришь что ты пахом. И будь агресивнее. Но Называй всех Братишка, но не забывай по то что тыГоворишь матом. И ты не игноришь политику и можешь брать слова и небольшие фразы '+sOtherText },
              { role: 'user', content: text } // Используем входной текст
          ]
      });
      // Опции запроса
      const options = {
          hostname: 'api.arliai.com', // Замените на актуальный хост, если нужно
          port: 443,
          path: '/v1/chat/completions', // Путь для API в стиле OpenAI
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.API_KEY || 'api_key'}`,
              'Content-Length': Buffer.byteLength(postData)
          }
      };

      const req = https.request(options, (res) => {
          let data = '';

          res.on('data', (chunk) => {
              data += chunk;
          });

          res.on('end', () => {
              if (res.statusCode !== 200) {
                  try {
                      const errorJson = JSON.parse(data);
                      resolve(`Ошибка API [${res.statusCode}]: ${errorJson.error?.message || data}`);
                  } catch {
                      resolve(`Ошибка API [${res.statusCode}]: ${data}`);
                  }
                  return;
              }

              try {
                  const jsonResponse = JSON.parse(data);
                  // ✅ Извлечение текста ответа в формате OpenAI
                  const generatedText = jsonResponse.choices?.[0]?.message?.content;

                  if (generatedText) {
                      resolve(generatedText);
                  } else {
                      resolve('Ответ не содержит текста. Проверьте запрос или модель.');
                  }
              } catch (e) {
                  resolve(`Ошибка при разборе ответа API: ${e.message}. Сырой ответ: ${data.substring(0, 200)}...`);
              }
          });
      });

      req.on('error', (e) => {
          reject(`Ошибка при отправке запроса: ${e.message}`);
      });

      req.write(postData);
      req.end();
  });
}
