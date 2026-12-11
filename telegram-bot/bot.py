import os
import logging
from telegram import Update
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes
from openai import OpenAI

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text(
        "🚀 Welcome to RepurposeBot!\n\n"
        "Send me any text and I'll turn it into social media posts.\n"
        "Commands: /start, /help\n\n"
        "Free: 5/day | Pro: Unlimited → message @youradmin for access."
    )

async def help_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("Just paste content. I'll generate posts for X, LinkedIn, Instagram, etc.")

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    text = update.message.text
    if not text or len(text) < 20:
        await update.message.reply_text("Please send longer content (at least a paragraph).")
        return

    await update.message.reply_text("Generating social posts...")

    prompt = f"""Turn this into 4 ready-to-post social media versions (X/Twitter, LinkedIn, Instagram caption, short Threads). Make them engaging and add relevant hashtags.\n\n{text[:6000]}"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=800
        )
        result = response.choices[0].message.content
        await update.message.reply_text(result)
    except Exception as e:
        await update.message.reply_text(f"Error: {str(e)}")

def main():
    token = os.getenv("TELEGRAM_TOKEN")
    if not token:
        raise ValueError("Set TELEGRAM_TOKEN")
    app = Application.builder().token(token).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", help_cmd))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    print("Bot running...")
    app.run_polling()

if __name__ == "__main__":
    main()
