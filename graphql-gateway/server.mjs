
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { GraphQLScalarType, Kind, valueFromASTUntyped } from 'graphql';

const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'Arbitrary JSON values',
  serialize: (value) => value,
  parseValue: (value) => value,
  parseLiteral: (ast) => valueFromASTUntyped(ast),
});

const typeDefs = `#graphql
scalar JSON

type Mutation {
  jsonConvertor(
    operation: String!
    content: String
    fileBase64: String
    fileName: String
  ): JSON!

  fileConvertor(
    operation: String!
    content: String
    fileBase64: String
    fileName: String
  ): JSON!

  fileGenerator(
    operation: String!
    content: String
  ): JSON!

  codeDiff(
    operation: String!
    originalContent: String
    modifiedContent: String
  ): JSON!
}

  type Query {
    hello: String!
    gatewayStatus: String!
    jsonDiff(leftContent: String!, rightContent: String!): JSON!
    jsonFormat(content: String!): JSON!
  }
`;

const resolvers = {
  JSON: JSONScalar,

  Query: {
    hello: () => 'Hello from TextToolkit GraphQL!',

    gatewayStatus: () => 'GraphQL gateway is running',

    jsonDiff: async (_, { leftContent, rightContent }) => {
      const baseUrl = (
        process.env.UPP_BASE_URL || 'http://upp-backend'
      ).replace(/\/+$/, '');

      const response = await fetch(
        `${baseUrl}/api/v1/text/json/diff`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            leftContent,
            rightContent,
          }),
        }
      );

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          `UPP returned a non-JSON response (HTTP ${response.status})`
        );
      }

      if (!response.ok) {
        throw new Error(
          `UPP JSON Diff failed (HTTP ${response.status}): ${
            result.message || responseText
          }`
        );
      }

      return result;
    },
    jsonFormat: async (_, { content }) => {
  const baseUrl = (
    process.env.UPP_BASE_URL || 'http://upp-backend'
  ).replace(/\/+$/, '');

  const response = await fetch(
    `${baseUrl}/api/v1/text/json/format`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ content }),
    }
  );

  const responseText = await response.text();

  let result;
  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `UPP returned a non-JSON response (HTTP ${response.status})`
    );
  }

  if (!response.ok) {
    throw new Error(
      `UPP JSON Formatter failed (HTTP ${response.status}): ${
        result.message || responseText
      }`
    );
  }

  return result;
},
  },

  Mutation: {
  jsonConvertor: async (_, { operation, content, fileBase64, fileName }) => {
    const endpoints = {
      JSON_TO_EXCEL: 'json-to-excel',
      JSON_TO_CSV: 'json-to-csv',
      JSON_TO_TSV: 'json-to-tsv',
      JSON_TO_MARKDOWN: 'json-to-markdown',
      JSON_TO_HTML: 'json-to-html',
    };

    const endpoint = endpoints[operation.toUpperCase()];

    if (!endpoint) {
      throw new Error(
        `Unsupported JSON Converter operation: ${operation}`
      );
    }

    const baseUrl = (
      process.env.UPP_BASE_URL || 'http://upp-backend'
    ).replace(/\/+$/, '');

    const response = await fetch(
      `${baseUrl}/api/v1/text/json/${endpoint}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: '*/*',
        },
        body: JSON.stringify({ content }),
      }
    );

    const buffer = Buffer.from(await response.arrayBuffer());
    const responseText = buffer.toString('utf8');

    if (!response.ok) {
      let message = responseText;

      try {
        const errorData = JSON.parse(responseText);
        message = errorData.message || responseText;
      } catch {
        // Keep the original response text.
      }

      throw new Error(
        `JSON Converter failed (HTTP ${response.status}): ${message}`
      );
    }

    const contentType =
      response.headers.get('content-type') || 'application/octet-stream';

    // Return ordinary JSON responses as parsed objects.
    if (contentType.includes('application/json')) {
      try {
        return JSON.parse(responseText);
      } catch {
        throw new Error('UPP returned invalid JSON.');
      }
    }

    // Return downloaded files as Base64.
    return {
      fileName: endpoint === 'json-to-excel'
        ? 'output_excel.zip'
        : (fileName || `output.${endpoint.replace('json-to-', '')}`),
      contentType,
      base64: buffer.toString('base64'),
    };
  },
},
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: {
    port: 4000,
    host: '0.0.0.0',
  },
});

console.log(`GraphQL gateway ready at ${url}`);
