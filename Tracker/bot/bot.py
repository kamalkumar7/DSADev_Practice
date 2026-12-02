import asyncio
import logging
import os
from datetime import time, timezone
from pathlib import Path

# Load .env if present (local dev)
_env_file = Path(__file__).parent / ".env"
if _env_file.exists():
    for _line in _env_file.read_text().splitlines():
        if _line.strip() and not _line.startswith("#") and "=" in _line:
            _k, _v = _line.split("=", 1)
            os.environ.setdefault(_k.strip(), _v.strip())

from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import (
    Application,
    CallbackQueryHandler,
    CommandHandler,
    ContextTypes,
)

from potd_fetcher import fetch_potd
from git_logger import append_potd_entry, git_commit, append_test_entry

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BOT_TOKEN = os.environ["BOT_TOKEN"]
OWNER_ID = int(os.environ["OWNER_ID"])

# Daily prompt at 09:00 IST = 03:30 UTC
DAILY_HOUR_UTC = 3
DAILY_MINUTE_UTC = 30


def _owner_only(func):
    async def wrapper(update: Update, ctx: ContextTypes.DEFAULT_TYPE):
        uid = (update.effective_user or {}).id if update.effective_user else None
        if uid != OWNER_ID:
            return
        return await func(update, ctx)
    return wrapper


async def send_potd_prompt(context: ContextTypes.DEFAULT_TYPE):
    potd = fetch_potd()
    context.bot_data["potd"] = potd
    keyboard = [[
        InlineKeyboardButton("✅ Yes, solved it!", callback_data="potd_yes"),
        InlineKeyboardButton("❌ Not today", callback_data="potd_no"),
    ]]
    text = (
        f"📅 *LeetCode POTD — {potd['date']}*\n\n"
        f"[{potd['number']}. {potd['title']}]({potd['url']})\n"
        f"Difficulty: *{potd['difficulty']}*  |  Topics: _{potd['topics']}_\n\n"
        f"Did you solve it today?"
    )
    await context.bot.send_message(
        chat_id=OWNER_ID,
        text=text,
        parse_mode="Markdown",
        reply_markup=InlineKeyboardMarkup(keyboard),
    )


@_owner_only
async def potd_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()

    if query.data == "potd_no":
        await query.edit_message_text("No worries! Come back tomorrow 💪")
        return

    potd = context.bot_data.get("potd")
    if not potd:
        potd = fetch_potd()

    try:
        append_potd_entry(potd)
        commit_msg = git_commit(potd)
        await query.edit_message_text(
            f"✅ Logged & committed!\n\n`{commit_msg}`",
            parse_mode="Markdown",
        )
    except Exception as e:
        logger.error("Failed to commit: %s", e)
        await query.edit_message_text(f"⚠️ Logged to dsa.md but git push failed:\n`{e}`", parse_mode="Markdown")


@_owner_only
async def cmd_potd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Manual trigger: /potd"""
    await send_potd_prompt(context)


@_owner_only
async def cmd_test(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Write a test entry to test_connection.md to verify bot→repo pipeline."""
    try:
        commit_msg = append_test_entry()
        await update.message.reply_text(
            f"✅ Logged & committed!\n\n`{commit_msg}`",
            parse_mode="Markdown",
        )
    except Exception as e:
        logger.error("Test command failed: %s", e)
        await update.message.reply_text(f"⚠️ Failed:\n`{e}`", parse_mode="Markdown")


@_owner_only
async def cmd_start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text(
        "👋 DSA Tracker Bot active!\n\nI'll ping you daily at 9 AM IST with the LeetCode POTD.\nYou can also type /potd anytime to log manually.\n/test — verify bot→repo connection"
    )


def main():
    app = Application.builder().token(BOT_TOKEN).build()

    app.add_handler(CommandHandler("start", cmd_start))
    app.add_handler(CommandHandler("potd", cmd_potd))
    app.add_handler(CommandHandler("test", cmd_test))
    app.add_handler(CallbackQueryHandler(potd_callback, pattern="^potd_"))

    # Schedule daily job at 03:30 UTC (09:00 IST)
    app.job_queue.run_daily(
        send_potd_prompt,
        time=time(hour=DAILY_HOUR_UTC, minute=DAILY_MINUTE_UTC, tzinfo=timezone.utc),
        name="daily_potd",
    )

    logger.info("Bot started.")
    app.run_polling(drop_pending_updates=True)


if __name__ == "__main__":
    asyncio.set_event_loop(asyncio.new_event_loop())
    main()
