#include <napi.h>
#include <cstdint>
#include <vector>

extern "C" {
#include "api.h"
#include "rng.h"
}

static std::vector<unsigned char> bufferFromValue(Napi::Env env,
                                                  const Napi::Value &v,
                                                  size_t exactLen)
{
    if (!v.IsBuffer())
    {
        Napi::Error::New(env, "Expected Buffer").ThrowAsJavaScriptException();
        return {};
    }

    auto buf = v.As<Napi::Buffer<unsigned char>>();
    if (buf.Length() != exactLen)
    {
        Napi::Error::New(env, "Incorrect buffer length").ThrowAsJavaScriptException();
        return {};
    }

    return std::vector<unsigned char>(buf.Data(), buf.Data() + buf.Length());
}

static Napi::Value Sizes(const Napi::CallbackInfo &info)
{
    Napi::Env env = info.Env();
    Napi::Object o = Napi::Object::New(env);
    o.Set("algorithm", Napi::String::New(env, CRYPTO_ALGNAME));
    o.Set("publicKeyBytes",
          Napi::Number::New(env, static_cast<double>(CRYPTO_PUBLICKEYBYTES)));
    o.Set("secretKeyBytes",
          Napi::Number::New(env, static_cast<double>(CRYPTO_SECRETKEYBYTES)));
    o.Set("ciphertextBytes",
          Napi::Number::New(env, static_cast<double>(CRYPTO_CIPHERTEXTBYTES)));
    o.Set("sharedSecretBytes",
          Napi::Number::New(env, static_cast<double>(CRYPTO_BYTES)));
    return o;
}

static Napi::Value Keypair(const Napi::CallbackInfo &info)
{
    Napi::Env env = info.Env();

    std::vector<unsigned char> pk(CRYPTO_PUBLICKEYBYTES);
    std::vector<unsigned char> sk(CRYPTO_SECRETKEYBYTES);

    crypto_kem_keypair(pk.data(), sk.data());

    Napi::Object out = Napi::Object::New(env);
    out.Set("publicKey",
            Napi::Buffer<unsigned char>::Copy(env, pk.data(), pk.size()));
    out.Set("secretKey",
            Napi::Buffer<unsigned char>::Copy(env, sk.data(), sk.size()));
    return out;
}

static Napi::Value Encapsulate(const Napi::CallbackInfo &info)
{
    Napi::Env env = info.Env();
    if (info.Length() < 1 || !info[0].IsBuffer())
    {
        Napi::TypeError::New(env, "publicKey Buffer required").ThrowAsJavaScriptException();
        return env.Null();
    }

    auto pk = bufferFromValue(env, info[0], CRYPTO_PUBLICKEYBYTES);
    if (pk.empty() && env.IsExceptionPending())
        return env.Null();

    std::vector<unsigned char> ct(CRYPTO_CIPHERTEXTBYTES);
    std::vector<unsigned char> ss(CRYPTO_BYTES);

    crypto_kem_enc(ct.data(), ss.data(), pk.data());

    Napi::Object out = Napi::Object::New(env);
    out.Set("ciphertext",
            Napi::Buffer<unsigned char>::Copy(env, ct.data(), ct.size()));
    out.Set("sharedSecret",
            Napi::Buffer<unsigned char>::Copy(env, ss.data(), ss.size()));
    return out;
}

static Napi::Value Decapsulate(const Napi::CallbackInfo &info)
{
    Napi::Env env = info.Env();
    if (info.Length() < 2 || !info[0].IsBuffer() || !info[1].IsBuffer())
    {
        Napi::TypeError::New(env, "ciphertext and secretKey Buffers required")
            .ThrowAsJavaScriptException();
        return env.Null();
    }

    auto ct = bufferFromValue(env, info[0], CRYPTO_CIPHERTEXTBYTES);
    auto sk = bufferFromValue(env, info[1], CRYPTO_SECRETKEYBYTES);
    if ((ct.empty() || sk.empty()) && env.IsExceptionPending())
        return env.Null();

    std::vector<unsigned char> ss(CRYPTO_BYTES);

    crypto_kem_dec(ss.data(), ct.data(), sk.data());

    Napi::Object out = Napi::Object::New(env);
    out.Set("sharedSecret",
            Napi::Buffer<unsigned char>::Copy(env, ss.data(), ss.size()));
    return out;
}

static Napi::Object Register(Napi::Env env, Napi::Object exports)
{
    exports.Set(Napi::String::New(env, "sizes"),
                Napi::Function::New(env, Sizes));
    exports.Set(Napi::String::New(env, "keypair"),
                Napi::Function::New(env, Keypair));
    exports.Set(Napi::String::New(env, "encapsulate"),
                Napi::Function::New(env, Encapsulate));
    exports.Set(Napi::String::New(env, "decapsulate"),
                Napi::Function::New(env, Decapsulate));
    return exports;
}

Napi::Object Init(Napi::Env env, Napi::Object exports)
{
    randombytes_init(nullptr, nullptr, 256); /* Matches reference tests (no-op for rng_os.c) */
    return Register(env, exports);
}

NODE_API_MODULE(NODE_GYP_MODULE_NAME, Init)
