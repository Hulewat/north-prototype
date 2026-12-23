# Sidebar

Where you are, where you can go, and your conversations.

- Rows 28 tall, 18px line icons in `mute`, labels in `ink`, quiet group labels in `group-label`. One row is lit at a time, always the same way (a white box, its mark and word in navy), whether it's Chat, a page or a conversation: in a conversation, that conversation, not the page under it.
- Chat, first, always starts a new chat. K or typing keeps you in the conversation you're in.
- More pops out of the sidebar's edge on hover or a click: Search (⌘F), Agents, Company Health, ARR movement, then Teams. Its rows are the sidebar's rows, same colour, size and hover.
- Direct messages and North fold when you click their names. Folded, the name carries how many are unread; opening a conversation reads it.
- No chevrons anywhere in it. It folds to a rail in 0.3s (`turn.side`), and nothing on the page repaints while it moves.
- The hover grows from the pointer, as on every list.
