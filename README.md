# File Uprouter

## How to use

1. config `.env`
2. run `npm start`

### About `.env`
| config | descriptions |
| ------ | ------------ |
| PORT | server port |
| KEY_SEED | The seed uses to generate authentication key |
| DNS | server DNS |
| RATE_LIMIT | upload rate limit per minute |
| FILE_LIMIT | upload file size limit, config as string. e.g. `100mb` |


### How to upload
Request Data
```js
{
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: {
    data: "file data (base64-string)",
    extension: "file extension (string)",
    key: "Auth-key"
  }
}
```