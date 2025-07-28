// To parse this data:
//
//   import { Convert, ForumInfo } from "./file";
//
//   const forumInfo = Convert.toForumInfo(json);
//
// These functions will throw an error if the JSON doesn't
// match the expected interface, even if the JSON is valid.

export type ForumInfoType = {
  id: string
  userId: string
  type: number
  title: string
  content: string
  sort: number
  favouriteCount: number
  commentCount: number
  accepted: number
  createTime: number
  updateTime: number
  attachmentDtos: AttachmentDtoType[]
  userDto: UserDtoType
  commentDto: CommentDtoType
}

export type AttachmentDtoType = {
  id: string
  category: string
  name: string
  type: string
  path: string
  size: number
  createTime: number
}

export type CommentDtoType = {
  id: string
  parentId: string
  content: string
  picture: string
  isAdopted: number
  isAccepted: number
  accepted: number
  rejected: number
  createTime: number
  commentDtos: null
  userDto: UserDtoType
  byUserDto: UserDtoType
}

export type UserDtoType = {
  id: string
  name: string
  email: string
  phoneCountry: string
  phoneNumber: string
  googleOpenId: string
  appleOpenId: string
  password: string
  logo: string
  state: number
  token: string
  faultcodePush: number
  predictionPush: number
  systemPush: number
  likePush: number
  collectPUsh: number
  commentPush: number
  emailPush: number
  messagePush: number
  whoChat: string
  createTime: number
  updateTime: number
  merchantId: string
  point: number
  coupon: number
  favouriteCount: number
  commentCount: number
}

// Converts JSON strings to/from your types
// and asserts the results of JSON.parse at runtime
export class Convert {
  public static toForumInfo(json: string): ForumInfoType {
    return cast(JSON.parse(json), r('ForumInfo'))
  }

  public static forumInfoToJson(value: ForumInfoType): string {
    return JSON.stringify(uncast(value, r('ForumInfo')), null, 2)
  }
}

function invalidValue(typ: any, val: any, key: any, parent: any = ''): never {
  const prettyTyp = prettyTypeName(typ)
  const parentText = parent ? ` on ${parent}` : ''
  const keyText = key ? ` for key "${key}"` : ''
  throw Error(
    `Invalid value${keyText}${parentText}. Expected ${prettyTyp} but got ${JSON.stringify(val)}`,
  )
}

function prettyTypeName(typ: any): string {
  if (Array.isArray(typ)) {
    if (typ.length === 2 && typ[0] === undefined) {
      return `an optional ${prettyTypeName(typ[1])}`
    } else {
      return `one of [${typ
        .map((a) => {
          return prettyTypeName(a)
        })
        .join(', ')}]`
    }
  } else if (typeof typ === 'object' && typ.literal !== undefined) {
    return typ.literal
  } else {
    return typeof typ
  }
}

function jsonToJSProps(typ: any): any {
  if (typ.jsonToJS === undefined) {
    const map: any = {}
    typ.props.forEach((p: any) => (map[p.json] = { key: p.js, typ: p.typ }))
    typ.jsonToJS = map
  }
  return typ.jsonToJS
}

function jsToJSONProps(typ: any): any {
  if (typ.jsToJSON === undefined) {
    const map: any = {}
    typ.props.forEach((p: any) => (map[p.js] = { key: p.json, typ: p.typ }))
    typ.jsToJSON = map
  }
  return typ.jsToJSON
}

function transform(
  val: any,
  typ: any,
  getProps: any,
  key: any = '',
  parent: any = '',
): any {
  function transformPrimitive(typ: string, val: any): any {
    if (typeof typ === typeof val) return val
    return invalidValue(typ, val, key, parent)
  }

  function transformUnion(typs: any[], val: any): any {
    // val must validate against one typ in typs
    const l = typs.length
    for (let i = 0; i < l; i++) {
      const typ = typs[i]
      try {
        return transform(val, typ, getProps)
      } catch (_) {}
    }
    return invalidValue(typs, val, key, parent)
  }

  function transformEnum(cases: string[], val: any): any {
    if (cases.indexOf(val) !== -1) return val
    return invalidValue(
      cases.map((a) => {
        return l(a)
      }),
      val,
      key,
      parent,
    )
  }

  function transformArray(typ: any, val: any): any {
    // val must be an array with no invalid elements
    if (!Array.isArray(val)) return invalidValue(l('array'), val, key, parent)
    return val.map((el) => transform(el, typ, getProps))
  }

  function transformDate(val: any): any {
    if (val === null) {
      return null
    }
    const d = new Date(val)
    if (isNaN(d.valueOf())) {
      return invalidValue(l('Date'), val, key, parent)
    }
    return d
  }

  function transformObject(
    props: { [k: string]: any },
    additional: any,
    val: any,
  ): any {
    if (val === null || typeof val !== 'object' || Array.isArray(val)) {
      return invalidValue(l(ref || 'object'), val, key, parent)
    }
    const result: any = {}
    Object.getOwnPropertyNames(props).forEach((key) => {
      const prop = props[key]
      const v = Object.prototype.hasOwnProperty.call(val, key)
        ? val[key]
        : undefined
      result[prop.key] = transform(v, prop.typ, getProps, key, ref)
    })
    Object.getOwnPropertyNames(val).forEach((key) => {
      if (!Object.prototype.hasOwnProperty.call(props, key)) {
        result[key] = transform(val[key], additional, getProps, key, ref)
      }
    })
    return result
  }

  if (typ === 'any') return val
  if (typ === null) {
    if (val === null) return val
    return invalidValue(typ, val, key, parent)
  }
  if (typ === false) return invalidValue(typ, val, key, parent)
  let ref: any = undefined
  while (typeof typ === 'object' && typ.ref !== undefined) {
    ref = typ.ref
    typ = typeMap[typ.ref]
  }
  if (Array.isArray(typ)) return transformEnum(typ, val)
  if (typeof typ === 'object') {
    return typ.hasOwnProperty('unionMembers')
      ? transformUnion(typ.unionMembers, val)
      : typ.hasOwnProperty('arrayItems')
        ? transformArray(typ.arrayItems, val)
        : typ.hasOwnProperty('props')
          ? transformObject(getProps(typ), typ.additional, val)
          : invalidValue(typ, val, key, parent)
  }
  // Numbers can be parsed by Date but shouldn't be.
  if (typ === Date && typeof val !== 'number') return transformDate(val)
  return transformPrimitive(typ, val)
}

function cast<T>(val: any, typ: any): T {
  return transform(val, typ, jsonToJSProps)
}

function uncast<T>(val: T, typ: any): any {
  return transform(val, typ, jsToJSONProps)
}

function l(typ: any) {
  return { literal: typ }
}

function a(typ: any) {
  return { arrayItems: typ }
}

function u(...typs: any[]) {
  return { unionMembers: typs }
}

function o(props: any[], additional: any) {
  return { props, additional }
}

function m(additional: any) {
  return { props: [], additional }
}

function r(name: string) {
  return { ref: name }
}

const typeMap: any = {
  ForumInfo: o(
    [
      { json: 'id', js: 'id', typ: '' },
      { json: 'userId', js: 'userId', typ: '' },
      { json: 'type', js: 'type', typ: 0 },
      { json: 'title', js: 'title', typ: '' },
      { json: 'content', js: 'content', typ: '' },
      { json: 'sort', js: 'sort', typ: 0 },
      { json: 'favouriteCount', js: 'favouriteCount', typ: 0 },
      { json: 'commentCount', js: 'commentCount', typ: 0 },
      { json: 'accepted', js: 'accepted', typ: 0 },
      { json: 'createTime', js: 'createTime', typ: 0 },
      { json: 'updateTime', js: 'updateTime', typ: 0 },
      {
        json: 'attachmentDtos',
        js: 'attachmentDtos',
        typ: a(r('AttachmentDto')),
      },
      { json: 'userDto', js: 'userDto', typ: r('UserDto') },
      { json: 'commentDto', js: 'commentDto', typ: r('CommentDto') },
    ],
    false,
  ),
  AttachmentDto: o(
    [
      { json: 'id', js: 'id', typ: '' },
      { json: 'category', js: 'category', typ: '' },
      { json: 'name', js: 'name', typ: '' },
      { json: 'type', js: 'type', typ: '' },
      { json: 'path', js: 'path', typ: '' },
      { json: 'size', js: 'size', typ: 0 },
      { json: 'createTime', js: 'createTime', typ: 0 },
    ],
    false,
  ),
  CommentDto: o(
    [
      { json: 'id', js: 'id', typ: '' },
      { json: 'parentId', js: 'parentId', typ: '' },
      { json: 'content', js: 'content', typ: '' },
      { json: 'picture', js: 'picture', typ: '' },
      { json: 'isAdopted', js: 'isAdopted', typ: 0 },
      { json: 'isAccepted', js: 'isAccepted', typ: 0 },
      { json: 'accepted', js: 'accepted', typ: 0 },
      { json: 'rejected', js: 'rejected', typ: 0 },
      { json: 'createTime', js: 'createTime', typ: 0 },
      { json: 'commentDtos', js: 'commentDtos', typ: null },
      { json: 'userDto', js: 'userDto', typ: r('UserDto') },
      { json: 'byUserDto', js: 'byUserDto', typ: r('UserDto') },
    ],
    false,
  ),
  UserDto: o(
    [
      { json: 'id', js: 'id', typ: '' },
      { json: 'name', js: 'name', typ: '' },
      { json: 'email', js: 'email', typ: '' },
      { json: 'phoneCountry', js: 'phoneCountry', typ: '' },
      { json: 'phoneNumber', js: 'phoneNumber', typ: '' },
      { json: 'googleOpenId', js: 'googleOpenId', typ: '' },
      { json: 'appleOpenId', js: 'appleOpenId', typ: '' },
      { json: 'password', js: 'password', typ: '' },
      { json: 'logo', js: 'logo', typ: '' },
      { json: 'state', js: 'state', typ: 0 },
      { json: 'token', js: 'token', typ: '' },
      { json: 'faultcodePush', js: 'faultcodePush', typ: 0 },
      { json: 'predictionPush', js: 'predictionPush', typ: 0 },
      { json: 'systemPush', js: 'systemPush', typ: 0 },
      { json: 'likePush', js: 'likePush', typ: 0 },
      { json: 'collectPUsh', js: 'collectPUsh', typ: 0 },
      { json: 'commentPush', js: 'commentPush', typ: 0 },
      { json: 'emailPush', js: 'emailPush', typ: 0 },
      { json: 'messagePush', js: 'messagePush', typ: 0 },
      { json: 'whoChat', js: 'whoChat', typ: '' },
      { json: 'createTime', js: 'createTime', typ: 0 },
      { json: 'updateTime', js: 'updateTime', typ: 0 },
      { json: 'merchantId', js: 'merchantId', typ: '' },
      { json: 'point', js: 'point', typ: 0 },
      { json: 'coupon', js: 'coupon', typ: 0 },
      { json: 'favouriteCount', js: 'favouriteCount', typ: 0 },
      { json: 'commentCount', js: 'commentCount', typ: 0 },
    ],
    false,
  ),
}
