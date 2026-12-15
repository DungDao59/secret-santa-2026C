    # **Task Brief: NCT Christmas Tree 2026 Website**

**To:** Tech Department

**From:** HR / Secret Santa 2026 Project Team

**Reference Website:** \[https\://merryverse.paba.dev\](https\://merryverse.paba.dev)  
**3D Model Resources**: \[https\://sketchfab.com/search?q=christmas+tree\&type=models\]  
**Timeline:** Dec 13 – Dec 20, 2026

## **1\. Project Overview & Goal**

We want to build a simple, cozy web app where NCT members can design their own digital ornament, attach a short message, and hang it on a shared **NCT Christmas Tree**.

This website supports our **Secret Santa 2026** bonding night—giving everyone a fun, interactive way to feel included, appreciate each other, and leave a little 2026 memory or 2027 wish on the club tree (which we can also display on the big screen in Audi 2.1.4).

## **2\. Basic User Flow**

1. **Land on the Tree:** Member opens the link (via QR code or club chat) and sees the shared NCT Christmas tree decorated with everyone's ornaments.  
2. **Create an Ornament:** Member clicks a clear **"Add Your Ornament"** button.  
3. **Customize & Write:** Member customizes their ornament, enters their **Name** (and optional department), and writes a **short 2026 reflection or holiday wish**.  
4. **Hang on the Tree:** Member submits, and their ornament immediately appears on the club tree.  
5. **Explore:** Anyone can click/tap on any ornament on the tree to read the message inside.

## **3\. What Must Have (Must-Haves)**

Keep the scope focused on a smooth, reliable experience:

* **Ornament Creator:** Easy way to personalize an ornament (e.g., choosing ornament shapes, colors, stickers/icons, or a simple drawing canvas—match the style of merryverse.paba.dev).  
* **Name & Message Input:** Text fields for the member's name and a short message (suggested limit: \~150–200 characters so it stays clean and readable).  
* **Shared Interactive Tree:** All submitted ornaments are saved in a database and visible to everyone in real time (or on refresh).  
* **Click-to-Read Popup:** Clicking any ornament opens a clean card showing the ornament, sender's name, and their message.  
* **Zero-Friction Access:** Members should be able to open the link and start creating right away—no sign-up needed.  
* **Mobile & Projector Friendly:** Works smoothly on phones (for members creating ornaments) and looks crisp on a wide laptop/projector screen (for displaying during the event).  
* **Basic Admin Delete:** A simple way for the Tech/HR lead (even just directly in the database) to remove duplicate, accidental, or inappropriate entries.  
* **Festive NCT Branding:** Cozy Christmas vibe with subtle NCT club branding (club logo/name in the header or tree star).

## **4\. What Must Not Have (Out of Scope)**

To hit our tight 1-week deadline without stress, please **do not** build:

* **No Login / Account System:** Do not require Google login, RMIT SSO, or password sign-ups—this adds friction and slows down development.  
* **No Heavy 3D Graphics:** Avoid heavy 3D rendering or overly complex animations that might lag on older phones or the auditorium projector.  
* **No Social Features:** No likes, comments, live chat, or user profiles.  
* **No Editing/Deleting by General Users:** Once submitted, members don't need an "edit my ornament" flow (Admin can handle mistakes).  
* **No Secret Santa Matching Logic:** Keep this website strictly for the Christmas tree and ornaments—gift matching is handled separately offline.

## **5\. Checkpoints & Deliverables**

| Milestone | Date | What We Need Ready |
| :---- | :---- | :---- |
| **Checkpoint 1 (MVP Review)** | **18/12/2026** | • Live staging/test link. • Core flow works end-to-end: create ornament → save to database → display on tree → click to read. • Basic mobile & desktop layout in place. • Quick review with HR/Project Lead to catch UX or text issues early.  |
| **Checkpoint 2 (Final Launch)** | **20/12/2026** | • All feedback from Checkpoint 1 fixed. • Final festive UI polish & NCT branding applied. • Tested with 10+ dummy ornaments (checking overlapping, speed, and mobile/projector display). • Final public link ready to share with the whole club (with test ornaments cleared).  |

