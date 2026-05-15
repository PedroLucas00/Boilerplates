# webhooks/receiver

Recebimento seguro de webhooks com **verificação de assinatura HMAC** — GitHub, Stripe e genérico.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `webhookVerifier.ts` | Middleware de verificação de assinatura + verifiers pré-configurados |
| `webhookRouter.ts` | Rotas de recebimento com dispatcher por tipo de evento |

## Como usar

### Registrar no app

```ts
// app.ts — IMPORTANTE: express.raw() ANTES do router para capturar o body bruto
app.use('/webhooks', express.raw({ type: 'application/json' }), webhookRouter)
```

### Adicionar um novo provedor

```ts
// Em webhookVerifier.ts, adicione ao WebhookVerifiers:
myService: () => verifyWebhookSignature({
  secret:     process.env.MY_SERVICE_SECRET!,
  headerName: 'x-my-service-signature',
  algorithm:  'sha256',
  prefix:     'sha256=',
})

// Em webhookRouter.ts, adicione a rota:
router.post('/my-service',
  WebhookVerifiers.myService(),
  async (req, res) => {
    res.sendStatus(200) // sempre responder 200 imediatamente
    await dispatch('my-service', req.body).catch(console.error)
  }
)
```

## Boas práticas

- **Responda 200 imediatamente** e processe em background — provedores reenviam se não receber resposta rápida
- Use `express.raw()` antes do middleware de verificação — o body precisa ser Buffer para o HMAC
- **Não use** `express.json()` antes da rota de webhooks — vai consumir o stream antes do `express.raw()`
- Processe em fila (BullMQ) para eventos demorados, mantendo a resposta rápida

## Segurança

- HMAC com `crypto.timingSafeEqual` — imune a timing attacks
- Verificação de timestamp opcional — protege contra replay attacks (tolerância padrão: 5 min)
- Chaves via variáveis de ambiente — nunca hardcoded
