import { gql } from 'graphql-request';

// 글쓰기·수정 화면의 시리즈 고르기용. 글 목록 없이 id와 제목만 가져온다
export const FETCH_SERIES_OPTIONS_GQL = gql`
  query GetSeriesOptions($userKey: UUID!) {
    seriesCollection(
      filter: { user_key: { eq: $userKey } }
      orderBy: [{ created_at: DescNullsLast }, { id: DescNullsLast }]
    ) {
      edges {
        node {
          id
          title
        }
      }
    }
  }
`;
