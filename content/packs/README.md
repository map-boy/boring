# content/packs

One file per mode. One card per line:

```
type|level|audience|en|fr|rw
```

- type: `t` truth, `d` dare
- level: `e` easy, `m` medium, `d` deep
- audience: `a` all ages, `t` 13+, `x` 18+, blank = mode default
- Lines starting with `#` are comments.

After editing: `npm run check:content` then `npm run content`.
