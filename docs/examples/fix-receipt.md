# 一次修复的真实回执

返回 [README](/100x-engineer-skill/)。

我们做了一个小店，并在里面埋了一个 bug：$49.00 的购物车加上 10% 优惠券时，优惠券被加到总价上，于是变成 $53.90 而不是 $44.10。一个从未见过该项目或本次 100x 改动的新智能体，被要求遵循技能，收到了这个请求：

```text
/100x the coupon on the cart page adds money instead of taking it off
```

这个 bug 就是一个符号。这是智能体在 `src/cart.mjs` 里做的修复：

```diff
-  return Math.round(sum + (sum * percent) / 100);
+  return Math.round(sum - (sum * percent) / 100);
```

这是 `100x proof done` 写出的回执，按保存时的样子呈现。其中每条命令都由 `100x` 运行过。这次运行是对指令的一次测试，而且只是一个项目上的一次运行，所以它展示的是回执长什么样，而不是修复有多可靠。此后我们把修复指南改短了：像这样的修复不再在 `verify/` 下添加文件。

---

**已修复，这是证明**

**请求：** 购物车页面上的优惠券是把钱加上去，而不是减掉

| 尝试 | 之前 | 之后 |
|---|---|---|
| 打开 /cart，应用 SAVE10，读取总价（小计是 $49.00，10% 优惠应为 $44.10） | 输出不含 "$44.10"，`id="total">$53.90` | 通过，`id="total">$44.10` |
| 打开 /cart，应用 HALF，读取总价（$49.00 打五折是 $24.50） | 未尝试 | 通过，`id="total">$24.50` |
| 打开 /cart 不使用优惠券，总价保持 $49.00 | 未尝试 | 通过，`id="total">$49.00` |

**项目自身的检查：** `npm test` 通过

**改动：** 6 个文件，`src/cart.mjs`、`test/cart.test.mjs`、`verify/history.tsv`、`verify/ledger.tsv`、`verify/mutation/coupon-total.txt`、`verify/red/coupon-total.txt`

**未检查：** 真实浏览器：购物车页面是用 curl 请求的

100x 运行了每条命令并记录了结果。

## 命令

- 打开 /cart，应用 SAVE10，读取总价（小计是 $49.00，10% 优惠应为 $44.10）

      PORT=$(100x port); export PORT; node src/server.mjs & S=$!; curl -s --retry 30 --retry-connrefused --retry-delay 1 "http://localhost:$PORT/cart?coupon=SAVE10" | grep -o 'id="total">[^<]*'; kill $S

- 打开 /cart，应用 HALF，读取总价（$49.00 打五折是 $24.50）

      PORT=$(100x port); export PORT; node src/server.mjs & S=$!; curl -s --retry 30 --retry-connrefused --retry-delay 1 "http://localhost:$PORT/cart?coupon=HALF" | grep -o 'id="total">[^<]*'; kill $S

- 打开 /cart 不使用优惠券，总价保持 $49.00

      PORT=$(100x port); export PORT; node src/server.mjs & S=$!; curl -s --retry 30 --retry-connrefused --retry-delay 1 "http://localhost:$PORT/cart?" | grep -o 'id="total">[^<]*'; kill $S
