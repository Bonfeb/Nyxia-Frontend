//Send New Messages
import React, { useState } from "react";
import { Box, TextField, IconButton, Paper } from "@mui/material";
import {
  Send as SendIcon,
  EmojiEmotions as EmojiIcon,
} from "@mui/icons-material";
import Picker from "emoji-picker-react";

const MessageInput = ({ onSendMessage, disabled }) => {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage("");
      setShowEmojiPicker(false);
    }
  };

  const onEmojiClick = (event, emojiObject) => {
    setMessage((prevMessage) => prevMessage + emojiObject.emoji);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1,
        borderTop: "1px solid",
        borderColor: "divider",
        position: "relative",
      }}
    >
      {showEmojiPicker && (
        <Box
          sx={{ position: "absolute", bottom: "100%", right: 0, zIndex: 10 }}
        >
          <Picker onEmojiClick={onEmojiClick} />
        </Box>
      )}

      <form onSubmit={handleSubmit}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            disabled={disabled}
          >
            <EmojiIcon />
          </IconButton>

          <TextField
            fullWidth
            multiline
            maxRows={4}
            variant="outlined"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={disabled}
            size="small"
            sx={{ mx: 1 }}
          />

          <IconButton
            type="submit"
            color="primary"
            disabled={!message.trim() || disabled}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </form>
    </Paper>
  );
};

export default MessageInput;
