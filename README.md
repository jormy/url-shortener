<p align="center">
  <img alt="url shortener website" src="public/images/hero.webp"/>
</p>

<h1 align="center">
  <a href="https://go.jorm.lol">Image Watermarker</a>
</h1>

<p align="center">
  <img alt="" src="https://img.shields.io/badge/Next.js-000000.svg?style=for-the-badge&logo=Next.js&labelColor=000">
  <img alt="" src="https://img.shields.io/github/languages/top/jormy/url-shortener?style=for-the-badge&labelColor=000">
  <img alt="" src="https://img.shields.io/github/last-commit/jormy/url-shortener?style=for-the-badge&labelColor=000">
</p>

A fast, lightweight, ascii themed URL shortener for turning long links into clean short URLs under `go.jorm.lol`. Features custom slugs, expiry dates, password protection, and more.

## Features

- **Customisable slugs** - choose between generating a random slug, 2 random English words, or type in your own custom slug!
- **Link expiry** - set an optional expiration for links
- **Password protection** - lock sensitive links behind hashed passwords with built-in rate limiting!

<p align="center">
  <img alt="Link creation options" src="public/images/options.webp" width="400"/>
</p>

- **Query parameter preservation** - HTTP redirects keep your query strings and UTM parameters intact.
- **Cookie-scoped recents list** - view and delete the links you created in the recents list. uses a cookie-based history so no login is needed.
- **Visit counting** - track how many times each shortened link has been visited.
- **ASCII theme** - site has a animated ascii background, and a 404 page with seasonal animated ASCII art backgrounds.

<p align="center">
  <img alt="Link creation options" src="public/images/404.webp" width="400"/>

  <img alt="Link creation options" src="public/images/christmas-404.webp" width="400"/>
</p>

### How to use

1. drop the long link you want to shorten into the input field.
2. stick with a random slug, pick a short English word, or enter a custom one.
3. add an expiry window or protect the link with a password if you want to
4. generate your `go.jorm.lol` link and copy it in one click!
5. revisit or delete links you created directly from your recents list.

## Tech Stack

- Framework - [Next.js](https://nextjs.org/) (App Router)
- Styling - [TailwindCSS](https://tailwindcss.com/)
- ASCII Components - [ascii.rest](https://ascii.rest/)
- Database - [Neon](https://neon.tech/) Postgres + [Drizzle ORM](https://orm.drizzle.team/)
- Deployment - [Vercel](https://vercel.com/)

## Privacy

no accounts or sign-ups are required. your recent link list is scoped to your browser via cookies, and link passwords are stored hashed.
