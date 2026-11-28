import { test, expect } from "@playwright/test"

const baseUrl = "https://pokeapi.co/api/v2/"

type NamedResource = { name: string; url: string }

test("get favorite pokemon and verify type", async ({ request }) => {
  let favoritePokemon: NamedResource | undefined
  let pokemonFormURL = ""

  await test.step("get favorite pokemon", async () => {
    const response = await request.get(`${baseUrl}pokemon?limit=50&offset=0`)
    // toBeOK() is asynchronous: without `await` the test moves on before it has checked anything.
    await expect(response).toBeOK()

    const data: { results: NamedResource[] } = await response.json()
    favoritePokemon = data.results.find((pokemon) => pokemon.name === "pikachu")
    expect(favoritePokemon, "pikachu should be in the first 50 pokemon").toBeDefined()
  })

  await test.step("get pokemon form", async () => {
    const response = await request.get(favoritePokemon!.url)
    await expect(response).toBeOK()

    const pokemon: { forms: NamedResource[] } = await response.json()
    // `forms` is an array, so `forms.url` was undefined and the next request got an invalid URL.
    pokemonFormURL = pokemon.forms[0].url
  })

  await test.step("verify pokemon type", async () => {
    const response = await request.get(pokemonFormURL)
    await expect(response).toBeOK()

    const pokemonForm: { types: { slot: number; type: NamedResource }[] } = await response.json()
    // `type` is an object ({ name, url }); the value to compare is its name.
    expect(pokemonForm.types[0].type.name).toBe("electric")
  })
})
