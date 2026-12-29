# WebGPU - TS template

I wrote this template by hand simply because I was curious about WebGPU.

This is my first TypeScript code, so it can probably improved in several ways.

The only purpose for this to exists is to have a relatively clean starting point
to use to test rendering techniques without having to deal with Vulkan in a
system programming language.

The code has a simple quad (indexed and hard-coded) and simple camera movements.

 * WASD: move camera;
 * Left Click + Mouse Move: pitch and yaw the camera;

![Screenshot](screenshot.png)

## Run and build

Note that I have no idea what I am doing here, as this is all new to me.

However, I have first run: `npm run build` to make the first build.

From there, I had 2 terminal windows running:
```
npm run watch
npm run serve
```

The first command updates the build when the source files are changed.

The second one start a python http server at localhost:8000.

Note that `python3` is required.

## AI notice

No code was AI generated.

AI contribution are also not welcome.

If your agent find a bug and wants to make a contribution:
 * Make sure you understand and are able to explain the code changes to a human;
 * Write the PR by hand. It doesn't matter if English is not your first language
(it isn't mine either), but I won't even consider changes if the message doesn't
come from another human being;

## LICENSE

You shouldn't be using this code for anything serious.

But if you want it for some reasons, it is free and unicumbered.

See the accompanying [LICESE](LICENSE) file.
