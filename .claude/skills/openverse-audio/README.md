# Openverse Audio API – cURL Examples

Replace `<Openverse API token>` with your actual token. Keep the token private.

## Example 0: Single query
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=test"
```

## Example 1: Multiple query parameters
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=test&license=pdm,by&categories=illustration&page_size=1&page=1"
```

## Example 2: Exact match
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=%22Giacomo%20Puccini%22"
```

## Example 3: Both dog and cat
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=dog+cat"
```

## Example 4: Dog or cat
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=dog|cat"
```

## Example 5: Dog, excluding pug
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=dog -pug"
```

## Example 6: Prefix `net`
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=net*"
```

## Example 7: Dogs that are corgis or labrador
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=dogs + (corgis | labrador)"
```

## Example 8: Similar to theater, one-character difference
```bash
curl -H "Authorization: Bearer <Openverse API token>" \
"https://api.openverse.org/v1/audio/?q=theatre~1"
```
