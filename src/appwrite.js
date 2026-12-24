import { Client, ID, Query, TablesDB } from "appwrite";

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const TABLE_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;

const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject(PROJECT_ID);

const tables = new TablesDB(client);
const table = { databaseId: DATABASE_ID, tableId: TABLE_ID };

export const updateSearchCount = async (query, movie) => {
  const searchTerm = query.trim().toLowerCase();
  // Use Appwrite SDK to check if the search term exists
  try {
    const result = await tables.listRows({
      ...table,
      queries: [Query.equal("searchTerm", searchTerm)],
    });

    if (result.rows.length > 0) {
      await tables.incrementRowColumn({
        ...table,
        rowId: result.rows[0].$id,
        column: "count",
      });
    } else {
      // If it doesn't exist, create a new row with count = 1
      await tables.createRow({
        ...table,
        rowId: ID.unique(),
        data: {
          searchTerm,
          count: 1,
          movie_id: movie.id,
          title: movie.title,
          poster_url: movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : null,
        },
      });
    }
  } catch (error) {
    console.error("Error updating search count:", error);
  }
};

export const getTrendingMovies = async () => {
  try {
    const result = await tables.listRows({
      ...table,
      queries: [Query.orderDesc("count"), Query.limit(5)],
    });
    return result.rows;
  } catch (error) {
    console.error("Error fetching trending movies:", error);
    return [];
  }
};
