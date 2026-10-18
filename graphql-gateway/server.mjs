
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

const typeDefs = `#graphql
  type Query {
    hello: String!
    gatewayStatus: String!
  }
`;

const resolvers = {
  Query: {
    hello: () => 'Hello from TextToolkit GraphQL!',
    gatewayStatus: () => 'GraphQL gateway is running',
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
