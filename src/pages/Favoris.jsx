import { useEffect, useState } from "react"
import eglises from "../data/eglises"
import Header from "../components/Header"
import EgliseCard from "../components/EgliseCard"

export default function Favoris() {
  const [paysSelectionne, setPaysSelectionne] =
    useState("Tous")

  const [typeSelectionne, setTypeSelectionne] =
    useState("Tous")

  const [tri, setTri] =
    useState("recent")

  const [favoris, setFavoris] =
    useState([])

  const [chargement, setChargement] =
    useState(true)

  useEffect(() => {
    async function chargerFavoris() {
      try {
        const response =
          await fetch("/api/favoris")

        if (!response.ok) {
          throw new Error(
            "Impossible de récupérer les favoris"
          )
        }

        const data =
          await response.json()

        setFavoris(data)
      } catch (error) {
        console.error(error)
      } finally {
        setChargement(false)
      }
    }

    chargerFavoris()
  }, [])

  // ─────────────────────────────
  // UNIQUEMENT LES ÉGLISES FAVORITES
  // ─────────────────────────────

  const eglisesFavorites =
    eglises.filter((eglise) =>
      favoris.includes(eglise.id)
    )

  // ─────────────────────────────
  // VALEURS DISPONIBLES DANS LES FILTRES
  // ─────────────────────────────

  const paysDisponibles = [
    ...new Set(
      eglisesFavorites.map(
        (eglise) => eglise.pays
      )
    ),
  ].sort()

  const typesDisponibles = [
    ...new Set(
      eglisesFavorites.map(
        (eglise) => eglise.type
      )
    ),
  ].sort()

  // ─────────────────────────────
  // FILTRES
  // ─────────────────────────────

  let eglisesAffichees =
    eglisesFavorites.filter(
      (eglise) =>
        (paysSelectionne === "Tous" ||
          eglise.pays === paysSelectionne) &&
        (typeSelectionne === "Tous" ||
          eglise.type === typeSelectionne)
    )

  // ─────────────────────────────
  // TRI
  // ─────────────────────────────

  if (tri === "alpha") {
    eglisesAffichees =
      [...eglisesAffichees].sort(
        (a, b) =>
          a.nom.localeCompare(b.nom)
      )
  }

  if (tri === "random") {
    eglisesAffichees =
      [...eglisesAffichees].sort(
        () => Math.random() - 0.5
      )
  }

  return (
    <div className="min-h-screen bg-stone-100">

      <Header />

      <main className="mx-auto max-w-7xl p-10">

        {/* TITRE */}

        <h1
          className="mb-8 text-6xl font-bold tracking-wide"
          style={{
            fontFamily:
              "Bookman Old Style, serif",
          }}
        >
          <span className="mr-2 text-6xl not-italic">
            💜
          </span>

          <span className="italic">
            Mes favoris ({favoris.length})
          </span>
        </h1>

        {chargement ? (
          <p className="text-xl text-gray-600">
            Chargement des favoris...
          </p>
        ) : (
          <>

            {/* FILTRE PAYS */}

            <select
              value={paysSelectionne}
              onChange={(e) =>
                setPaysSelectionne(
                  e.target.value
                )
              }
              className="mb-8 rounded-full border border-[#E8D5EF] bg-white px-5 py-3 shadow-md transition-all duration-300 hover:border-[#CA7CDF] focus:border-[#CA7CDF] focus:outline-none"
            >
              <option value="Tous">
                Filtre par pays
              </option>

              {paysDisponibles.map(
                (pays) => (
                  <option
                    key={pays}
                    value={pays}
                  >
                    {pays}
                  </option>
                )
              )}
            </select>

            {/* FILTRE TYPE */}

            <select
              value={typeSelectionne}
              onChange={(e) =>
                setTypeSelectionne(
                  e.target.value
                )
              }
              className="mb-8 ml-4 rounded-full border border-[#E8D5EF] bg-white px-5 py-3 shadow-md transition-all duration-300 hover:border-[#CA7CDF] focus:border-[#CA7CDF] focus:outline-none"
            >
              <option value="Tous">
                Filtre par type d'église
              </option>

              {typesDisponibles.map(
                (type) => (
                  <option
                    key={type}
                    value={type}
                  >
                    {type}
                  </option>
                )
              )}
            </select>

            {/* TRI */}

            <select
              value={tri}
              onChange={(e) =>
                setTri(e.target.value)
              }
              className="mb-8 ml-4 rounded-full border border-[#E8D5EF] bg-white px-5 py-3 shadow-md transition-all duration-300 hover:border-[#CA7CDF] focus:border-[#CA7CDF] focus:outline-none"
            >
              <option value="recent">
                Tri par défaut
              </option>

              <option value="alpha">
                🔤 A → Z
              </option>

              <option value="random">
                🎲 Aléatoire
              </option>
            </select>

            {/* LISTE */}

            {eglisesFavorites.length === 0 ? (
              <p className="text-xl text-gray-600">
                Vous n'avez encore aucune
                église en favori.
              </p>
            ) : eglisesAffichees.length === 0 ? (
              <p className="text-xl text-gray-600">
                Aucune église ne correspond
                aux filtres sélectionnés.
              </p>
            ) : (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">

                {eglisesAffichees.map(
                  (eglise) => (
                    <EgliseCard
                      key={eglise.id}
                      eglise={eglise}
                    />
                  )
                )}

              </div>
            )}

          </>
        )}

      </main>

    </div>
  )
}