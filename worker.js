const CODE_ADMIN = "2028";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // ─────────────────────────────
    // FAVORIS — GET
    // Tout le monde peut lire les favoris
    // ─────────────────────────────
    if (url.pathname === "/api/favoris" && request.method === "GET") {
      const { results } = await env.DB
        .prepare("SELECT eglise_id FROM favoris ORDER BY id")
        .all();

      return Response.json(
        results.map((row) => row.eglise_id)
      );
    }

    // ─────────────────────────────
    // FAVORIS — POST
    // Ajouter / retirer un favori
    // ─────────────────────────────
    if (url.pathname === "/api/favoris" && request.method === "POST") {
      try {
        const data = await request.json();

        if (data.code !== CODE_ADMIN) {
          return Response.json(
            { error: "Code incorrect" },
            { status: 401 }
          );
        }

        const id = String(data.id || "").trim();

        if (!id) {
          return Response.json(
            { error: "ID d'église invalide" },
            { status: 400 }
          );
        }

        if (data.action === "add") {
          await env.DB
            .prepare(
              "INSERT OR IGNORE INTO favoris (eglise_id) VALUES (?)"
            )
            .bind(id)
            .run();
        }

        if (data.action === "remove") {
          await env.DB
            .prepare(
              "DELETE FROM favoris WHERE eglise_id = ?"
            )
            .bind(id)
            .run();
        }

        const { results } = await env.DB
          .prepare("SELECT eglise_id FROM favoris ORDER BY id")
          .all();

        return Response.json(
          results.map((row) => row.eglise_id)
        );

      } catch (error) {
        return Response.json(
          { error: "Requête invalide" },
          { status: 400 }
        );
      }
    }

    // ─────────────────────────────
    // MASTERCLASS — GET
    // Tout le monde peut voir les photos
    // ─────────────────────────────
    if (
      url.pathname === "/api/masterclass" &&
      request.method === "GET"
    ) {
      const { results } = await env.DB
        .prepare(
          "SELECT eglise_id, photo_index FROM masterclass ORDER BY id"
        )
        .all();

      return Response.json(results);
    }

    // ─────────────────────────────
    // MASTERCLASS — POST
    // Ajouter / retirer une photo
    // Code administrateur obligatoire
    // ─────────────────────────────
    if (
      url.pathname === "/api/masterclass" &&
      request.method === "POST"
    ) {
      try {
        const data = await request.json();

        // Vérification du code
        if (data.code !== CODE_ADMIN) {
          return Response.json(
            { error: "Code incorrect" },
            { status: 401 }
          );
        }

        const egliseId = String(data.eglise_id || "").trim();
        const photoIndex = Number(data.photo_index);

        if (!egliseId || !Number.isInteger(photoIndex)) {
          return Response.json(
            { error: "Photo invalide" },
            { status: 400 }
          );
        }

        // Ajouter la photo
        if (data.action === "add") {
          await env.DB
            .prepare(
              `INSERT OR IGNORE INTO masterclass
              (eglise_id, photo_index)
              VALUES (?, ?)`
            )
            .bind(egliseId, photoIndex)
            .run();
        }

        // Retirer la photo
        if (data.action === "remove") {
          await env.DB
            .prepare(
              `DELETE FROM masterclass
              WHERE eglise_id = ? AND photo_index = ?`
            )
            .bind(egliseId, photoIndex)
            .run();
        }

        // Renvoyer la liste actuelle
        const { results } = await env.DB
          .prepare(
            "SELECT eglise_id, photo_index FROM masterclass ORDER BY id"
          )
          .all();

        return Response.json(results);

      } catch (error) {
        console.error(error);

        return Response.json(
          { error: "Requête invalide" },
          { status: 400 }
        );
      }
    }

    // ─────────────────────────────
    // TON SITE REACT
    // ─────────────────────────────
    return env.ASSETS.fetch(request);
  },
};