# User experience

Read this when a change affects what a person sees, does or waits for. It is about
whether the task works, not how it looks.

## Start from the task

- Write one line: who, trying to do what, where, how often, and what worries them.
- Walk the whole path: how they arrive, the steps, the end, and what comes next. Remove
  steps before polishing them.
- One main action per view, named by its result ("Send invoice", not "Submit").
- Use their words, from the domain and existing screens. The same thing has one name.
- Follow the pattern the product already uses. A new one needs a reason.

## Always answer three questions

Where am I? What can I do? What just happened?

- **Feedback:** show something at once. Under a second, the control's own state is enough;
  longer, show progress; much longer, let them leave and tell them when it is done.
- **Result:** say what changed and where to find it. Show the change in place.
- **Lists:** keep search, filters, page and scroll when they come back. Put what people
  share or return to in the address.

## Forms

- Ask only for what is needed now. Good defaults. Remember what they already gave.
- Visible labels, the right keyboard and autofill, help before the mistake.
- Check when they leave a field or submit, not while they type the first letter.
- An error says what is wrong and how to fix it, beside the field, and focus goes there.
- Never lose typed work: not on an error, a timeout, or going back. Warn before leaving.
- Block double submits. Keep the button clickable when its reason for being off is not
  obvious, and explain on click; a disabled button needs a visible reason.

## Mistakes

- Prevent first, undo second, confirm last. Confirm only what cannot be undone, naming the
  thing and the effect. Type-to-confirm only for the worst.
- Errors in plain words, with a way out: retry, fix, go back, get help. Codes are secondary.
- Not allowed, not found, empty, filtered to nothing, offline and broken are six different
  messages.
- A value they may not see is shown as hidden, never as zero.

## All the states

First use, empty, one, many, too many, long text, missing parts, no permission, read only,
partly failed, stale, offline, expired session. Decide which apply; build those.

## Reading and reach

- Most important first. Short sentences. Dates, numbers, money and plurals by locale; room
  for longer languages and right-to-left where supported.
- Works by keyboard, screen reader, touch, zoom and slow connection. Targets large enough to
  hit. Nothing depends on hover or colour alone.
- Speed is part of it: show what they came for first, and do not move it after it appears.

## Honest

No hidden costs, pre-ticked consent, guilt wording, fake urgency, or an exit harder than the
entry. Ask for permission and data when the reason is clear.

## Check

- [ ] Did the task from start to end, on a narrow screen, by keyboard, and with a slow or
      failing request.
- [ ] Someone new would know what to do without help.
- [ ] Every state that applies has been seen, or is listed as not seen.
- [ ] Words match the rest of the product.
- [ ] Measured against a goal, when the request named one.
