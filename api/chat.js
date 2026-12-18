export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method tidak diizinkan."
        });
    }

    try {
        const { question } = req.body || {};

        if (!question || !question.trim()) {
            return res.status(400).json({
                error: "Pertanyaan tidak boleh kosong."
            });
        }

        const apiKey = process.env.OPENROUTER_API_KEY;
        const model = process.env.OPENROUTER_MODEL;

        if (!apiKey || !model) {
            return res.status(500).json({
                error: "Konfigurasi AI belum dipasang di Vercel."
            });
        }

        const response = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://vercel.com",
                    "X-Title": "Rizix AI Study Assistant"
                },
                body: JSON.stringify({
                    model: model,
                    messages: [
                        {
                            role: "system",
                            content: "Kamu adalah Rizix AI Study Assistant. Bantu mahasiswa memahami materi kuliah dengan bahasa Indonesia yang sederhana, jelas, sopan, dan mudah dipahami. Berikan penjelasan, ringkasan, serta contoh jika diperlukan."
                        },
                        {
                            role: "user",
                            content: question
                        }
                    ],
                    temperature: 0.7
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || "Gagal menghubungi model AI."
            });
        }

        const answer = data.choices?.[0]?.message?.content;

        if (!answer) {
            return res.status(502).json({
                error: "Model AI tidak memberikan jawaban."
            });
        }

        return res.status(200).json({
            answer: answer
        });

    } catch (error) {
        return res.status(500).json({
            error: "Terjadi kesalahan pada server."
        });
    }
}