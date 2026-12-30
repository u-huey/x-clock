# When are you on X?

Enter an X username. See when they post, and the best time to catch them.

No login. The time zone is guessed from the location X shows and the hours the account goes quiet, and you can change it.

## Run it

```bash
bun install
bun run dev
```

Open http://localhost:3000, or go straight to someone with `/?u=rauchg`.

## Good to know

- It reads the latest 200 public posts that have a photo or a video. Text posts and replies are not counted.
- Data comes from [FxTwitter](https://github.com/FxEmbed/FxEmbed), an unofficial source that sometimes fails. If it does, try again in a minute.
- Not affiliated with X.

Built with Next.js and shadcn/ui.

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md). Use it, change it and share it for anything noncommercial. Commercial use is not allowed.

The shadcn/ui components in `components/ui` and the skill in `.claude/skills/shadcn` come from [shadcn/ui](https://github.com/shadcn-ui/ui) and stay under its MIT license.
