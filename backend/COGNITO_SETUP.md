# Cognito Pre Sign-up Lambda Trigger Setup

Tämä dokumentaatio selittää miten konfiguroidaan automaattinen käyttäjien vahvistus Cognito-rekisteröinnin yhteydessä.

## Yleiskuvaus

Pre Sign-up Lambda trigger vahvistaa käyttäjät automaattisesti rekisteröinnin yhteydessä, jolloin käyttäjien ei tarvitse vahvistaa sähköpostia manuaalisesti.

## Asennusohjeet (AWS Console)

### 1. Rakenna Lambda-funktio

```bash
cd backend
npm run build
```

Koodi löytyy `dist/preSignUp.js` tiedostosta.

### 2. Luo Lambda-funktio AWS Console:sta

1. Mene AWS Lambda Consoleen
2. Klikkaa **"Create function"**
3. Valitse **"Author from scratch"**
4. Aseta:
   - **Function name**: `receipt-analyzer-pre-signup`
   - **Runtime**: Node.js 20.x
   - **Architecture**: x86_64
5. Klikkaa **"Create function"**

### 3. Kopioi koodi Lambda-funktioon

1. Avaa Lambda-funktion Code editor
2. Kopioi `dist/preSignUp.js` tiedoston sisältö
3. Korvaa oletuskoodi kopioidulla koodilla
4. Klikkaa **"Deploy"**

### 4. Lambda-funktion oikeudet

**Hyvä uutinen:** Pre Sign-up trigger ei tarvitse erillisiä Cognito-oikeuksia!

Lambda-funktio vain palauttaa eventin jossa `autoConfirmUser` ja `autoVerifyEmail` ovat `true`, ja Cognito hoitaa vahvistuksen automaattisesti. AWS lisää automaattisesti tarvittavat oikeudet kun konfiguroit triggerin Cognito User Poolissa (vaihe 5).

Lambda-funktiolla tarvitsee olla vain perus CloudWatch Logs -oikeudet, jotka AWS lisää automaattisesti kun luot funktion.

### 5. Konfiguroi Cognito User Pool trigger

1. Mene AWS Cognito Consoleen
2. Valitse User Pool johon trigger liitetään
3. Mene **"Sign-up experience"** → **"Lambda triggers"** (vasemmalla navigaatiossa)
4. Etsi **"Pre sign-up"** trigger
5. Valitse dropdownista: `receipt-analyzer-pre-signup`
6. Klikkaa **"Save changes"**

### 6. Vahvista että trigger on konfiguroitu

1. Mene Lambda-funktioon
2. **Configuration** → **Permissions**
3. Tarkista että **Resource-based policy** sisältää Cognito User Poolin ARN:n (AWS lisää tämän automaattisesti kun konfiguroit triggerin vaiheessa 5)

Jos et näe resource-based policya, palaa vaiheeseen 5 ja varmista että tallensit muutokset Cognito User Poolissa.

## Testaus

Rekisteröi uusi käyttäjä frontend-sovelluksessa. Käyttäjän pitäisi:
1. Rekisteröityä onnistuneesti
2. Olla automaattisesti vahvistettu (ei tarvitse vahvistaa sähköpostia)
3. Pystyä kirjautumaan sisään heti rekisteröinnin jälkeen

## Huomioita

- Lambda-funktio on hyvin yksinkertainen ja nopea (timeout 10s riittää)
- Funktio ei vaadi ulkoisia riippuvuuksia
- **Ei tarvitse erillisiä Cognito-oikeuksia** - Lambda vain palauttaa eventin ja Cognito hoitaa vahvistuksen
- AWS lisää automaattisesti resource-based policy:n kun konfiguroit triggerin Cognito User Poolissa
- Käytössä on **Cognito User Pools** (ei Identity Pools tai Sync)

## AWS Dokumentaatio

- [Pre Sign-up Lambda Trigger](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-lambda-pre-sign-up.html)
- [Lambda Permissions for Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools-working-with-aws-lambda-triggers.html)

